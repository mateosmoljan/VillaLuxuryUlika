import hr from "@/messages/hr.json";
import en from "@/messages/en.json";
import de from "@/messages/de.json";
import it from "@/messages/it.json";
import type { AdminLocale } from "@/lib/admin/brand";
import { extraMessages } from "@/lib/content/extra";
import { planTextKeyMigration } from "@/lib/content/keyMigration";
import { applyOverrides, buildCatalog, type LocaleCode, type TextEntry } from "@/lib/content/tree";
import { getContentStore } from "@/lib/db/store";

const files = { hr, en, de, it } as const;

let memo: { at: number; overrides: Record<string, Record<LocaleCode, string>> | null } | null = null;

export function clearContentMemo() {
  memo = null;
}

export function staticPack(locale: LocaleCode) {
  return { ...files[locale], ...extraMessages(locale) };
}

export function staticCatalog(): TextEntry[] {
  return buildCatalog({
    hr: staticPack("hr"),
    en: staticPack("en"),
    de: staticPack("de"),
    it: staticPack("it"),
  });
}

export async function loadLocaleMessages(locale: string) {
  const code = (locale in files ? locale : "en") as LocaleCode;
  const base = staticPack(code);
  const overrides = await loadOverrides();
  if (!overrides) return base;
  const slice: Record<string, string> = {};
  for (const [key, row] of Object.entries(overrides)) {
    if (typeof row[code] === "string") slice[key] = row[code];
  }
  return applyOverrides(base, slice);
}

async function loadOverrides() {
  if (memo && Date.now() - memo.at < 2000) return memo.overrides;
  const overrides = await readOverrides();
  memo = { at: Date.now(), overrides };
  return overrides;
}

async function migratedRows(store: Awaited<ReturnType<typeof getContentStore>>) {
  const rows = await store.readTexts();
  const plan = planTextKeyMigration(rows, staticCatalog());
  if (!plan.remove.length) return rows;
  if (store.writable) {
    if (plan.upserts.length) await store.writeTexts(plan.upserts);
    await store.deleteTexts(plan.remove);
  }
  const removed = new Set(plan.remove);
  const kept = new Map(rows.filter((row) => !removed.has(row.key)).map((row) => [row.key, row]));
  plan.upserts.forEach((row) => kept.set(row.key, row));
  return Array.from(kept.values());
}

async function readOverrides() {
  try {
    const store = await getContentStore();
    if (store.source === "none") return null;
    const rows = await migratedRows(store);
    if (!rows.length) return null;
    const overrides: Record<string, Record<LocaleCode, string>> = {};
    rows.forEach((row) => {
      overrides[row.key] = { hr: row.hr, en: row.en, de: row.de, it: row.it };
    });
    return overrides;
  } catch {
    return null;
  }
}

export async function mergedCatalog() {
  const catalog = staticCatalog();
  const overrides = await readOverrides();
  if (!overrides) return catalog;
  return catalog.map((entry) => {
    const row = overrides[entry.key];
    if (!row) return entry;
    return { ...entry, hr: row.hr, en: row.en, de: row.de, it: row.it };
  });
}

export function isLocale(value: string): value is AdminLocale {
  return value === "hr" || value === "en" || value === "de" || value === "it";
}
