import type { TextEntry } from "@/lib/content/tree";
import type { TextRow } from "@/lib/db/types";

/** Old stored keys that still name another house, mapped to the current key. */
export const textKeyRenames: Record<string, string> = {
  "Titles.Villa_Panorama": "Titles.property_name",
};

export function planTextKeyMigration(rows: TextRow[], catalog: TextEntry[]) {
  const byKey = new Map(rows.map((row) => [row.key, row]));
  const catalogByKey = new Map(catalog.map((entry) => [entry.key, entry]));
  const upserts: TextRow[] = [];
  const remove: string[] = [];

  Object.entries(textKeyRenames).forEach(([from, to]) => {
    const previous = byKey.get(from);
    if (!previous) return;
    const current = byKey.get(to);
    const seed = catalogByKey.get(to);
    upserts.push({
      key: to,
      page: seed?.page || current?.page || previous.page,
      section: seed?.section || current?.section || previous.section,
      label: seed?.label || current?.label || previous.label,
      hr: choose(current?.hr, previous.hr, seed?.hr),
      en: choose(current?.en, previous.en, seed?.en),
      de: choose(current?.de, previous.de, seed?.de),
      it: choose(current?.it, previous.it, seed?.it),
    });
    remove.push(from);
  });

  return { upserts, remove };
}

function choose(current: string | undefined, previous: string, seed: string | undefined) {
  if (current == null) return previous;
  if (seed != null && current === seed && previous !== seed) return previous;
  return current;
}
