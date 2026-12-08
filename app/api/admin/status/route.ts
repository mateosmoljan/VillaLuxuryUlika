import { NextResponse } from "next/server";
import { hasSession } from "@/lib/adminSession";
import { ensureSeeded } from "@/lib/db/seed";
import { blobConfigured, getContentStore } from "@/lib/db/store";
import { mediaUploadsWork } from "@/lib/media/blobMedia";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!hasSession()) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const store = await getContentStore();
  if (store.writable) await ensureSeeded(store).catch(() => undefined);
  const [texts, media, days] = await Promise.all([
    store.readTexts().catch(() => []),
    store.readMedia().catch(() => []),
    store.readDays().catch(() => []),
  ]);
  return NextResponse.json({
    source: store.source,
    writable: store.writable,
    notice: store.notice,
    blob: await mediaUploadsWork(),
    counts: {
      texts: texts.length,
      media: media.length,
      blocked: days.filter((day) => day.closed).length,
      priced: days.filter((day) => day.price != null).length,
    },
    env: {
      HOST_PASSWORD_HASH: Boolean(process.env.HOST_PASSWORD_HASH),
      SESSION_SECRET: Boolean(process.env.SESSION_SECRET),
      DATABASE_URL: Boolean(process.env.DATABASE_URL || process.env.POSTGRES_URL),
      BLOB_READ_WRITE_TOKEN: blobConfigured(),
    },
  });
}
