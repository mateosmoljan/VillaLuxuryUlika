import { describeField, fieldLabel } from "./fieldLabels";
import { flattenStrings } from "./flatten";

export { applyOverrides, flattenStrings } from "./flatten";

export type LocaleCode = "hr" | "en" | "de" | "it";

export type TextEntry = {
  key: string;
  page: string;
  section: string;
  label: string;
  order: number;
  hr: string;
  en: string;
  de: string;
  it: string;
};

export function buildCatalog(packs: Record<LocaleCode, unknown>): TextEntry[] {
  const flat = {
    hr: flattenStrings(packs.hr),
    en: flattenStrings(packs.en),
    de: flattenStrings(packs.de),
    it: flattenStrings(packs.it),
  };
  return Object.keys(flat.hr)
    .map((key) => {
      const place = describeField(key);
      return {
        key,
        page: place.page,
        section: place.section,
        label: fieldLabel(place),
        order: place.order,
        hr: flat.hr[key] ?? "",
        en: flat.en[key] ?? "",
        de: flat.de[key] ?? "",
        it: flat.it[key] ?? "",
      };
    })
    .sort((a, b) => a.order - b.order || a.key.localeCompare(b.key, "hr"));
}
