import { promises as fs } from "fs";
import path from "path";
import { BlobNotFoundError, head, put } from "@vercel/blob";
import { clearRange, eachDate, patchRange, type CalendarPatches, type DayPatch } from "@/lib/calendarData";
import { daysToPatches } from "@/lib/calendar/public";
import { dailyPrices } from "@/lib/dailyPrices";
import type { DayRow } from "@/lib/db/types";
import { getContentStore } from "@/lib/db/store";

const BLOB_PATH = "ulika-calendar.json";
const PREVIEW_FILE = path.join("/tmp", "ulika-admin-calendar.json");

export type StoreState = {
  source: "builtin" | "blob" | "preview-file" | "postgres" | "file";
  writable: boolean;
  patches: CalendarPatches;
  notice: string;
};

function blobToken() {
  return process.env.BLOB_READ_WRITE_TOKEN || "";
}

function previewFileAllowed() {
  return process.env.VERCEL_ENV !== "production";
}

export async function loadStore(): Promise<StoreState> {
  try {
    const store = await getContentStore();
    if (store.source !== "none") {
      const days = await store.readDays();
      return {
        source: store.source === "postgres" ? "postgres" : "file",
        writable: store.writable,
        patches: daysToPatches(days),
        notice: store.notice,
      };
    }
  } catch {
    /* fall through to the previous blob file */
  }
  if (blobToken()) {
    try {
      const meta = await head(BLOB_PATH, { token: blobToken() });
      const response = await fetch(meta.url, {
        headers: { Authorization: `Bearer ${blobToken()}` },
        cache: "no-store",
      });
      if (!response.ok) throw new Error(String(response.status));
      const parsed = (await response.json()) as { patches?: CalendarPatches };
      return {
        source: "blob",
        writable: true,
        patches: parsed.patches || {},
        notice: "",
      };
    } catch (error) {
      const missing =
        error instanceof BlobNotFoundError ||
        (error instanceof Error && /does not exist/i.test(error.message));
      if (missing) {
        return {
          source: "blob",
          writable: true,
          patches: {},
          notice: "",
        };
      }
      return {
        source: "blob",
        writable: false,
        patches: {},
        notice: "Calendar storage could not be read. Try again in a moment.",
      };
    }
  }
  if (!previewFileAllowed()) {
    return {
      source: "builtin",
      writable: false,
      patches: {},
      notice: "Calendar storage is not configured. Set BLOB_READ_WRITE_TOKEN. The public site keeps the built-in prices.",
    };
  }
  try {
    const raw = await fs.readFile(PREVIEW_FILE, "utf8");
    const parsed = JSON.parse(raw) as { patches?: CalendarPatches };
    return {
      source: "preview-file",
      writable: true,
      patches: parsed.patches || {},
      notice: "Preview-only file store on this machine. Production ignores it until BLOB_READ_WRITE_TOKEN is set.",
    };
  } catch {
    return {
      source: "preview-file",
      writable: true,
      patches: {},
      notice: "Preview-only file store on this machine. Production ignores it until BLOB_READ_WRITE_TOKEN is set.",
    };
  }
}

async function writePatches(patches: CalendarPatches) {
  const body = JSON.stringify({ version: 1, updatedAt: new Date().toISOString(), patches });
  if (blobToken()) {
    await put(BLOB_PATH, body, {
      access: "private",
      token: blobToken(),
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 60,
    });
    return;
  }
  if (!previewFileAllowed()) {
    throw new Error("Calendar storage is not configured.");
  }
  await fs.writeFile(PREVIEW_FILE, body, "utf8");
}

function rowForDate(date: string, patch: DayPatch | undefined): DayRow {
  const base = date in dailyPrices ? dailyPrices[date] : null;
  return {
    date,
    price: patch && "price" in patch ? patch.price ?? null : base,
    closed: Boolean(patch?.closed),
    minNights: patch?.minNights ?? null,
    note: patch?.note || "",
  };
}

async function writeContent(from: string, to: string, patches: CalendarPatches) {
  const store = await getContentStore();
  if (!store.writable) throw new Error(store.notice || "Spremanje nije dostupno.");
  await store.writeDays(eachDate(from, to).map((date) => rowForDate(date, patches[date])));
}

export async function updateRange(from: string, to: string, patch: DayPatch) {
  const current = await loadStore();
  if (!current.writable) throw new Error(current.notice);
  const patches = patchRange(current.patches, from, to, patch);
  if (current.source === "postgres" || current.source === "file") await writeContent(from, to, patches);
  else await writePatches(patches);
  return patches;
}

export async function resetRange(from: string, to: string) {
  const current = await loadStore();
  if (!current.writable) throw new Error(current.notice);
  const patches = clearRange(current.patches, from, to);
  if (current.source === "postgres" || current.source === "file") await writeContent(from, to, patches);
  else await writePatches(patches);
  return patches;
}
