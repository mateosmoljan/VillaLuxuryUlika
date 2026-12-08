import { NextResponse } from "next/server";
import { hasSession } from "@/lib/adminSession";
import { publishSite } from "@/lib/content/publish";
import { mergedCatalog } from "@/lib/content/messages";
import { ensureSeeded } from "@/lib/db/seed";
import { getContentStore } from "@/lib/db/store";
import type { TextRow } from "@/lib/db/types";

export const dynamic = "force-dynamic";

function denied() {
  return NextResponse.json({ error: "unauthorized" }, { status: 401 });
}

export async function GET() {
  if (!hasSession()) return denied();
  const store = await getContentStore();
  if (store.writable) await ensureSeeded(store).catch(() => undefined);
  const entries = await mergedCatalog();
  return NextResponse.json({ writable: store.writable, notice: store.notice, entries });
}

export async function PUT(request: Request) {
  if (!hasSession()) return denied();
  const store = await getContentStore();
  if (!store.writable) return NextResponse.json({ error: store.notice }, { status: 503 });
  const body = (await request.json().catch(() => ({}))) as { entries?: TextRow[] };
  const entries = Array.isArray(body.entries) ? body.entries : [];
  if (!entries.length) return NextResponse.json({ error: "empty" }, { status: 400 });
  await store.writeTexts(
    entries.map((entry) => ({
      key: String(entry.key || ""),
      page: String(entry.page || ""),
      section: String(entry.section || ""),
      label: String(entry.label || ""),
      hr: String(entry.hr ?? ""),
      en: String(entry.en ?? ""),
      de: String(entry.de ?? ""),
      it: String(entry.it ?? ""),
    })).filter((entry) => entry.key)
  );
  publishSite();
  return NextResponse.json({ ok: true });
}
