import { promises as fs } from "fs";
import path from "path";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { randomUUID } from "crypto";
import { asNumber } from "@/lib/calendar/public";
import type { DayRow, MediaRow, RuleRow, SeasonRow, TextRow } from "@/lib/db/types";

type Sql = NeonQueryFunction<false, false>;

export type ContentStore = {
  source: "postgres" | "file" | "none";
  writable: boolean;
  notice: string;
  readTexts: () => Promise<TextRow[]>;
  writeTexts: (rows: TextRow[]) => Promise<void>;
  deleteTexts: (keys: string[]) => Promise<void>;
  readMedia: (collection?: string) => Promise<MediaRow[]>;
  writeMedia: (collection: string, rows: MediaRow[]) => Promise<void>;
  readDays: () => Promise<DayRow[]>;
  writeDays: (rows: DayRow[]) => Promise<void>;
  readRules: () => Promise<RuleRow[]>;
  writeRules: (rows: RuleRow[]) => Promise<void>;
  readSeasons: () => Promise<SeasonRow[]>;
  writeSeasons: (rows: SeasonRow[]) => Promise<void>;
};

const filePath = path.join(process.cwd(), ".data", "host-content.json");

type FileShape = {
  texts: TextRow[];
  media: MediaRow[];
  days: DayRow[];
  rules: RuleRow[];
  seasons: SeasonRow[];
};

function emptyFile(): FileShape {
  return { texts: [], media: [], days: [], rules: [], seasons: [] };
}

let sqlClient: Sql | null = null;
let schemaReady: Promise<void> | null = null;
let fileQueue: Promise<unknown> = Promise.resolve();

export function databaseUrl() {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
}

export function blobConfigured() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

function sql() {
  const url = databaseUrl();
  if (!url) return null;
  if (!sqlClient) sqlClient = neon(url);
  return sqlClient;
}

function fileAllowed() {
  return !process.env.VERCEL;
}

export async function getContentStore(): Promise<ContentStore> {
  if (sql()) return postgresStore();
  if (fileAllowed()) return fileStore();
  return {
    source: "none",
    writable: false,
    notice:
      "Baza nije spojena. Javna stranica koristi ugrađene tekstove, slike i cijene. U Vercelu otvori Storage → Create Database → Neon → plan Free i spoji bazu na ovaj projekt.",
    readTexts: async () => [],
    writeTexts: reject,
    deleteTexts: reject,
    readMedia: async () => [],
    writeMedia: reject,
    readDays: async () => [],
    writeRules: reject,
    readRules: async () => [],
    writeDays: reject,
    readSeasons: async () => [],
    writeSeasons: reject,
  };
}

function reject(): Promise<void> {
  return Promise.reject(new Error("Spremanje nije dostupno dok baza nije spojena."));
}

async function ensureSchema() {
  const client = sql();
  if (!client) return;
  if (!schemaReady) {
    schemaReady = (async () => {
      const statements = [
        `CREATE TABLE IF NOT EXISTS content_texts (
          key text PRIMARY KEY,
          page text NOT NULL DEFAULT '',
          section text NOT NULL DEFAULT '',
          label text NOT NULL DEFAULT '',
          hr text NOT NULL DEFAULT '',
          en text NOT NULL DEFAULT '',
          de text NOT NULL DEFAULT '',
          it text NOT NULL DEFAULT ''
        )`,
        `CREATE TABLE IF NOT EXISTS media_items (
          id text PRIMARY KEY,
          collection text NOT NULL,
          position int NOT NULL,
          src text NOT NULL,
          avif text NOT NULL DEFAULT '',
          width int NOT NULL DEFAULT 0,
          height int NOT NULL DEFAULT 0,
          alt_hr text NOT NULL DEFAULT '',
          alt_en text NOT NULL DEFAULT '',
          alt_de text NOT NULL DEFAULT '',
          alt_it text NOT NULL DEFAULT ''
        )`,
        `CREATE TABLE IF NOT EXISTS calendar_days (
          day date PRIMARY KEY,
          price numeric,
          closed boolean NOT NULL DEFAULT false,
          min_nights int,
          note text NOT NULL DEFAULT ''
        )`,
        `CREATE TABLE IF NOT EXISTS stay_rules (
          id text PRIMARY KEY,
          label text NOT NULL,
          kind text NOT NULL,
          from_md text NOT NULL DEFAULT '',
          to_md text NOT NULL DEFAULT '',
          nights int NOT NULL,
          sort int NOT NULL
        )`,
        `CREATE TABLE IF NOT EXISTS seasons (
          id text PRIMARY KEY,
          name text NOT NULL,
          start_date date NOT NULL,
          end_date date NOT NULL,
          price numeric NOT NULL,
          sort int NOT NULL
        )`,
        `CREATE TABLE IF NOT EXISTS login_attempts (
          ip text PRIMARY KEY,
          hits int NOT NULL,
          reset_at timestamptz NOT NULL
        )`,
      ];
      for (const statement of statements) await client.query(statement);
    })().catch((error) => {
      schemaReady = null;
      throw error;
    });
  }
  await schemaReady;
}

function postgresStore(): ContentStore {
  const client = sql()!;
  return {
    source: "postgres",
    writable: true,
    notice: "",
    readTexts: async () => {
      await ensureSchema();
      const rows = await client`SELECT key, page, section, label, hr, en, de, it FROM content_texts ORDER BY key`;
      return rows.map(textRow);
    },
    writeTexts: async (rows) => {
      await ensureSchema();
      for (const chunk of chunks(rows, 80)) {
        await client`
          INSERT INTO content_texts (key, page, section, label, hr, en, de, it)
          SELECT key, page, section, label, hr, en, de, it
          FROM jsonb_to_recordset(${JSON.stringify(chunk)}::jsonb)
            AS x(key text, page text, section text, label text, hr text, en text, de text, it text)
          ON CONFLICT (key) DO UPDATE SET
            page = EXCLUDED.page,
            section = EXCLUDED.section,
            label = EXCLUDED.label,
            hr = EXCLUDED.hr,
            en = EXCLUDED.en,
            de = EXCLUDED.de,
            it = EXCLUDED.it
        `;
      }
    },
    deleteTexts: async (keys) => {
      await ensureSchema();
      for (const key of keys) await client`DELETE FROM content_texts WHERE key = ${key}`;
    },
    readMedia: async (collection) => {
      await ensureSchema();
      const rows = collection
        ? await client`SELECT id, collection, position, src, avif, width, height, alt_hr, alt_en, alt_de, alt_it FROM media_items WHERE collection = ${collection} ORDER BY position, id`
        : await client`SELECT id, collection, position, src, avif, width, height, alt_hr, alt_en, alt_de, alt_it FROM media_items ORDER BY collection, position, id`;
      return rows.map(mediaRow);
    },
    writeMedia: async (collection, rows) => {
      await ensureSchema();
      await client`DELETE FROM media_items WHERE collection = ${collection}`;
      if (!rows.length) return;
      await client`
        INSERT INTO media_items (id, collection, position, src, avif, width, height, alt_hr, alt_en, alt_de, alt_it)
        SELECT id, collection, position, src, avif, width, height, alt_hr, alt_en, alt_de, alt_it
        FROM jsonb_to_recordset(${JSON.stringify(rows)}::jsonb)
          AS x(id text, collection text, position int, src text, avif text, width int, height int, alt_hr text, alt_en text, alt_de text, alt_it text)
      `;
    },
    readDays: async () => {
      await ensureSchema();
      const rows = await client`SELECT day::text AS day, price, closed, min_nights, note FROM calendar_days ORDER BY day`;
      return rows.map(dayRow);
    },
    writeDays: async (rows) => {
      await ensureSchema();
      for (const chunk of chunks(rows, 120)) {
        const payload = chunk.map((row) => ({
          day: row.date,
          price: row.price,
          closed: row.closed,
          min_nights: row.minNights,
          note: row.note,
        }));
        await client`
          INSERT INTO calendar_days (day, price, closed, min_nights, note)
          SELECT day::date, price, closed, min_nights, note
          FROM jsonb_to_recordset(${JSON.stringify(payload)}::jsonb)
            AS x(day text, price numeric, closed boolean, min_nights int, note text)
          ON CONFLICT (day) DO UPDATE SET
            price = EXCLUDED.price,
            closed = EXCLUDED.closed,
            min_nights = EXCLUDED.min_nights,
            note = EXCLUDED.note
        `;
      }
    },
    readRules: async () => {
      await ensureSchema();
      const rows = await client`SELECT id, label, kind, from_md, to_md, nights, sort FROM stay_rules ORDER BY sort, id`;
      return rows.map(ruleRow);
    },
    writeRules: async (rows) => {
      await ensureSchema();
      await client`DELETE FROM stay_rules`;
      if (!rows.length) return;
      const payload = rows.map((row) => ({
        id: row.id,
        label: row.label,
        kind: row.kind,
        from_md: row.from,
        to_md: row.to,
        nights: row.nights,
        sort: row.sort,
      }));
      await client`
        INSERT INTO stay_rules (id, label, kind, from_md, to_md, nights, sort)
        SELECT id, label, kind, from_md, to_md, nights, sort
        FROM jsonb_to_recordset(${JSON.stringify(payload)}::jsonb)
          AS x(id text, label text, kind text, from_md text, to_md text, nights int, sort int)
      `;
    },
    readSeasons: async () => {
      await ensureSchema();
      const rows = await client`SELECT id, name, start_date::text AS start_date, end_date::text AS end_date, price, sort FROM seasons ORDER BY sort, start_date`;
      return rows.map(seasonRow);
    },
    writeSeasons: async (rows) => {
      await ensureSchema();
      await client`DELETE FROM seasons`;
      if (!rows.length) return;
      const payload = rows.map((row) => ({
        id: row.id,
        name: row.name,
        start_date: row.start,
        end_date: row.end,
        price: row.price,
        sort: row.sort,
      }));
      await client`
        INSERT INTO seasons (id, name, start_date, end_date, price, sort)
        SELECT id, name, start_date::date, end_date::date, price, sort
        FROM jsonb_to_recordset(${JSON.stringify(payload)}::jsonb)
          AS x(id text, name text, start_date text, end_date text, price numeric, sort int)
      `;
    },
  };
}

function fileStore(): ContentStore {
  return {
    source: "file",
    writable: true,
    notice: "Lokalna datoteka za razvoj. Na Vercelu se koristi Neon.",
    readTexts: () => readFile().then((data) => data.texts),
    writeTexts: (rows) => updateFile((data) => ({ ...data, texts: mergeBy(data.texts, rows, (row) => row.key) })),
    deleteTexts: (keys) => updateFile((data) => ({ ...data, texts: data.texts.filter((row) => !keys.includes(row.key)) })),
    readMedia: async (collection) => {
      const data = await readFile();
      return collection ? data.media.filter((row) => row.collection === collection) : data.media;
    },
    writeMedia: (collection, rows) =>
      updateFile((data) => ({
        ...data,
        media: [...data.media.filter((row) => row.collection !== collection), ...rows],
      })),
    readDays: () => readFile().then((data) => data.days),
    writeDays: (rows) => updateFile((data) => ({ ...data, days: mergeBy(data.days, rows, (row) => row.date) })),
    readRules: () => readFile().then((data) => data.rules),
    writeRules: (rows) => updateFile((data) => ({ ...data, rules: rows })),
    readSeasons: () => readFile().then((data) => data.seasons),
    writeSeasons: (rows) => updateFile((data) => ({ ...data, seasons: rows })),
  };
}

function mergeBy<T>(current: T[], next: T[], key: (row: T) => string) {
  const map = new Map(current.map((row) => [key(row), row]));
  next.forEach((row) => map.set(key(row), row));
  return Array.from(map.values());
}

async function readFile() {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw) as FileShape;
    return { ...emptyFile(), ...parsed };
  } catch {
    return emptyFile();
  }
}

function updateFile(change: (data: FileShape) => FileShape) {
  const run = fileQueue.then(async () => {
    const data = change(await readFile());
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(data));
  });
  fileQueue = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

export function newId(prefix: string) {
  return `${prefix}-${randomUUID().slice(0, 8)}`;
}

function chunks<T>(rows: T[], size: number) {
  const out: T[][] = [];
  for (let index = 0; index < rows.length; index += size) out.push(rows.slice(index, index + size));
  return out;
}

function textRow(row: Record<string, unknown>): TextRow {
  return {
    key: String(row.key),
    page: String(row.page || ""),
    section: String(row.section || ""),
    label: String(row.label || ""),
    hr: String(row.hr || ""),
    en: String(row.en || ""),
    de: String(row.de || ""),
    it: String(row.it || ""),
  };
}

function mediaRow(row: Record<string, unknown>): MediaRow {
  return {
    id: String(row.id),
    collection: String(row.collection),
    position: Number(row.position) || 0,
    src: String(row.src || ""),
    avif: String(row.avif || ""),
    width: Number(row.width) || 0,
    height: Number(row.height) || 0,
    alt_hr: String(row.alt_hr || ""),
    alt_en: String(row.alt_en || ""),
    alt_de: String(row.alt_de || ""),
    alt_it: String(row.alt_it || ""),
  };
}

function dayRow(row: Record<string, unknown>): DayRow {
  const raw = String(row.day || "");
  return {
    date: raw.slice(0, 10),
    price: asNumber(row.price),
    closed: Boolean(row.closed),
    minNights: row.min_nights == null ? null : asNumber(row.min_nights),
    note: String(row.note || ""),
  };
}

function ruleRow(row: Record<string, unknown>): RuleRow {
  const kind = row.kind === "default" || row.kind === "easter" ? row.kind : "window";
  return {
    id: String(row.id),
    label: String(row.label || ""),
    kind,
    from: String(row.from_md || ""),
    to: String(row.to_md || ""),
    nights: Number(row.nights) || 1,
    sort: Number(row.sort) || 0,
  };
}

function seasonRow(row: Record<string, unknown>): SeasonRow {
  return {
    id: String(row.id),
    name: String(row.name || ""),
    start: String(row.start_date || "").slice(0, 10),
    end: String(row.end_date || "").slice(0, 10),
    price: asNumber(row.price) ?? 0,
    sort: Number(row.sort) || 0,
  };
}
