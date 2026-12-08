import { NextResponse } from "next/server";
import { rulesFromRows } from "@/lib/calendar/public";
import { loadStore } from "@/lib/calendarStore";
import { getContentStore } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const store = await loadStore();
    let rules = null;
    if (store.source === "postgres" || store.source === "file") {
      const content = await getContentStore();
      const rows = await content.readRules();
      if (rows.length) rules = rulesFromRows(rows);
    }
    return NextResponse.json(
      { source: store.source, patches: store.patches, rules },
      { headers: { "cache-control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { source: "builtin", patches: {}, rules: null },
      { headers: { "cache-control": "no-store" } }
    );
  }
}
