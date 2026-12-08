import { dailyPrices } from "@/lib/dailyPrices";
import { staticCatalog } from "@/lib/content/messages";
import { allMediaSeeds } from "@/lib/media/catalog";
import { builtinStayRules } from "@/lib/minStay";
import type { DayRow, MediaRow, RuleRow, TextRow } from "@/lib/db/types";
import { planTextKeyMigration } from "@/lib/content/keyMigration";
import type { ContentStore } from "@/lib/db/store";

const windowLabels: Record<string, string> = {
  "12-29": "Nova godina",
  "05-08": "8.5. – 4.6.",
  "06-05": "5.6. – 10.9.",
  "09-11": "11.9. – 1.10.",
};

export function seedTexts(): TextRow[] {
  return staticCatalog().map((entry) => ({
    key: entry.key,
    page: entry.page,
    section: entry.section,
    label: entry.label,
    hr: entry.hr,
    en: entry.en,
    de: entry.de,
    it: entry.it,
  }));
}

export function seedMedia(): MediaRow[] {
  return allMediaSeeds().map(({ collection, item, position }) => ({
    id: item.id,
    collection,
    position,
    src: item.src,
    avif: "",
    width: item.width,
    height: item.height,
    alt_hr: item.alts.hr,
    alt_en: item.alts.en,
    alt_de: item.alts.de,
    alt_it: item.alts.it,
  }));
}

export function seedDays(): DayRow[] {
  return Object.keys(dailyPrices)
    .sort()
    .map((date) => ({
      date,
      price: dailyPrices[date],
      closed: false,
      minNights: null,
      note: "",
    }));
}

export function seedRules(): RuleRow[] {
  const rules = builtinStayRules();
  return [
    { id: "default", label: "Zima", kind: "default", from: "", to: "", nights: rules.defaultNights, sort: 0 },
    ...rules.windows.map((window, index) => ({
      id: `window-${index + 1}`,
      label: windowLabels[window.from] || `${window.from} – ${window.to}`,
      kind: "window" as const,
      from: window.from,
      to: window.to,
      nights: window.nights,
      sort: index + 1,
    })),
    { id: "easter", label: "Uskrs", kind: "easter", from: "", to: "", nights: rules.easterNights, sort: 20 },
  ];
}

export async function ensureSeeded(store: ContentStore) {
  if (!store.writable) return;
  const existing = await store.readTexts();
  const plan = planTextKeyMigration(existing, staticCatalog());
  if (plan.remove.length) {
    if (plan.upserts.length) await store.writeTexts(plan.upserts);
    await store.deleteTexts(plan.remove);
  }
  const [texts, media, days, rules] = await Promise.all([
    store.readTexts(),
    store.readMedia(),
    store.readDays(),
    store.readRules(),
  ]);
  if (!texts.length) await store.writeTexts(seedTexts());
  if (!media.length) {
    const grouped = new Map<string, MediaRow[]>();
    seedMedia().forEach((row) => {
      const list = grouped.get(row.collection) || [];
      list.push(row);
      grouped.set(row.collection, list);
    });
    for (const [collection, rows] of Array.from(grouped.entries())) await store.writeMedia(collection, rows);
  }
  if (!days.length) await store.writeDays(seedDays());
  if (!rules.length) await store.writeRules(seedRules());
}
