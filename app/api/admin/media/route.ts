import { NextResponse } from "next/server";
import { hasSession } from "@/lib/adminSession";
import { publishSite } from "@/lib/content/publish";
import { collectionLabels, mediaCatalogs, type MediaCollection } from "@/lib/media/catalog";
import { ensureSeeded } from "@/lib/db/seed";
import { getContentStore } from "@/lib/db/store";
import { isPrivateStoreError } from "@/lib/media/publicStore";
import { saveImage } from "@/lib/media/saveImage";
import type { MediaRow } from "@/lib/db/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function denied() {
  return NextResponse.json({ error: "unauthorized" }, { status: 401 });
}

function isCollection(value: string): value is MediaCollection {
  return value in mediaCatalogs;
}

export async function GET(request: Request) {
  if (!hasSession()) return denied();
  const store = await getContentStore();
  if (store.writable) await ensureSeeded(store).catch(() => undefined);
  const collection = new URL(request.url).searchParams.get("collection") || "hero";
  if (!isCollection(collection)) return NextResponse.json({ error: "collection" }, { status: 400 });
  const items = (await store.readMedia(collection)).sort((a, b) => a.position - b.position);
  return NextResponse.json({
    writable: store.writable,
    notice: store.notice,
    collections: collectionLabels,
    collection,
    items,
  });
}

export async function PUT(request: Request) {
  if (!hasSession()) return denied();
  const store = await getContentStore();
  if (!store.writable) return NextResponse.json({ error: store.notice }, { status: 503 });
  const body = (await request.json().catch(() => ({}))) as { collection?: string; items?: MediaRow[] };
  if (!body.collection || !isCollection(body.collection) || !Array.isArray(body.items)) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  if (body.items.some((item) => !String(item.src || "").trim())) {
    return NextResponse.json({ error: "Slike: spremanje ne radi." }, { status: 503 });
  }
  const items = body.items.map((item, position) => ({
    id: String(item.id),
    collection: body.collection as string,
    position,
    src: String(item.src || ""),
    avif: String(item.avif || ""),
    width: Number(item.width) || 0,
    height: Number(item.height) || 0,
    alt_hr: String(item.alt_hr || ""),
    alt_en: String(item.alt_en || ""),
    alt_de: String(item.alt_de || ""),
    alt_it: String(item.alt_it || ""),
  }));
  await store.writeMedia(body.collection, items);
  publishSite();
  return NextResponse.json({ ok: true });
}

export async function POST(request: Request) {
  if (!hasSession()) return denied();
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "file" }, { status: 400 });
  if (!file.type.startsWith("image/")) return NextResponse.json({ error: "type" }, { status: 400 });
  if (file.size > 20 * 1024 * 1024) return NextResponse.json({ error: "size" }, { status: 400 });
  try {
    const saved = await saveImage(Buffer.from(await file.arrayBuffer()));
    if (!saved.src) return NextResponse.json({ error: "Slike: spremanje ne radi." }, { status: 503 });
    return NextResponse.json(saved);
  } catch (error) {
    const message = error instanceof Error && !isPrivateStoreError(error) && error.message.startsWith("Slike:")
      ? error.message
      : "Slike: spremanje ne radi.";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
