import { NextResponse } from "next/server";
import { mediaCatalogs, type MediaCollection } from "@/lib/media/catalog";
import { getContentStore } from "@/lib/db/store";
import type { MediaRow } from "@/lib/db/types";

export const dynamic = "force-dynamic";

function isCollection(value: string): value is MediaCollection {
  return value in mediaCatalogs;
}

function altFor(row: MediaRow, locale: string) {
  if (locale === "hr") return row.alt_hr;
  if (locale === "de") return row.alt_de;
  if (locale === "it") return row.alt_it;
  return row.alt_en;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const collection = url.searchParams.get("collection") || "";
  const locale = url.searchParams.get("locale") || "hr";
  if (!isCollection(collection)) return NextResponse.json({ items: [] });
  try {
    const store = await getContentStore();
    if (store.source === "none") return NextResponse.json({ items: [] });
    const rows = await store.readMedia(collection);
    return NextResponse.json({
      items: rows
        .sort((a, b) => a.position - b.position)
        .map((row) => ({
          id: row.id,
          src: row.src,
          alt: altFor(row, locale),
          width: row.width,
          height: row.height,
        })),
    });
  } catch {
    return NextResponse.json({ items: [] });
  }
}
