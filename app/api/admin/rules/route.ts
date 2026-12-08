import { NextResponse } from "next/server";
import { hasSession } from "@/lib/adminSession";
import { publishSite } from "@/lib/content/publish";
import { ensureSeeded } from "@/lib/db/seed";
import { getContentStore } from "@/lib/db/store";
import type { RuleRow, SeasonRow } from "@/lib/db/types";

export const dynamic = "force-dynamic";

function denied() {
  return NextResponse.json({ error: "unauthorized" }, { status: 401 });
}

export async function GET() {
  if (!hasSession()) return denied();
  const store = await getContentStore();
  if (store.writable) await ensureSeeded(store).catch(() => undefined);
  const [rules, seasons] = await Promise.all([store.readRules(), store.readSeasons()]);
  return NextResponse.json({ writable: store.writable, notice: store.notice, rules, seasons });
}

export async function PUT(request: Request) {
  if (!hasSession()) return denied();
  const store = await getContentStore();
  if (!store.writable) return NextResponse.json({ error: store.notice }, { status: 503 });
  const body = (await request.json().catch(() => ({}))) as { rules?: RuleRow[]; seasons?: SeasonRow[] };
  if (Array.isArray(body.rules)) {
    await store.writeRules(
      body.rules.map((rule, index) => ({
        id: String(rule.id || `rule-${index + 1}`),
        label: String(rule.label || ""),
        kind: rule.kind === "default" || rule.kind === "easter" ? rule.kind : "window",
        from: String(rule.from || ""),
        to: String(rule.to || ""),
        nights: Math.max(1, Number(rule.nights) || 1),
        sort: Number(rule.sort ?? index),
      }))
    );
  }
  if (Array.isArray(body.seasons)) {
    await store.writeSeasons(
      body.seasons.map((season, index) => ({
        id: String(season.id || `season-${index + 1}`),
        name: String(season.name || "Sezona"),
        start: String(season.start || "").slice(0, 10),
        end: String(season.end || "").slice(0, 10),
        price: Number(season.price) || 0,
        sort: index,
      }))
    );
  }
  publishSite();
  return NextResponse.json({ ok: true });
}
