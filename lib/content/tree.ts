export type LocaleCode = "hr" | "en" | "de" | "it";

export type TextEntry = {
  key: string;
  page: string;
  section: string;
  label: string;
  hr: string;
  en: string;
  de: string;
  it: string;
};

const groups: Record<string, { page: string; section: string }> = {
  Titles: { page: "Zajedničko", section: "Naslovi" },
  Buttons: { page: "Zajedničko", section: "Gumbi" },
  Navigation: { page: "Navigacija", section: "Izbornik" },
  Breadcrumb: { page: "Navigacija", section: "Putanja" },
  HeaderSwiper: { page: "Početna", section: "Naslovnica" },
  About: { page: "Početna", section: "O vili" },
  Distances: { page: "Početna", section: "Udaljenosti" },
  Acommodation: { page: "Početna", section: "Smještaj" },
  Photogalleries: { page: "Početna", section: "Galerije" },
  Tourist_Guide: { page: "Početna", section: "Vodič" },
  Send_Message: { page: "Početna", section: "Poruka" },
  Footer: { page: "Podnožje", section: "Podnožje" },
  Categorization: { page: "Vila", section: "Kategorizacija" },
  Villa_Description: { page: "Vila", section: "Opis" },
  Villa_Features: { page: "Vila", section: "Sadržaji" },
  Villa_BookStay: { page: "Vila", section: "Rezervacija" },
  Map_Location: { page: "Vila", section: "Karta" },
  Availability_Calendar: { page: "Vila", section: "Kalendar" },
  Calendar: { page: "Vila", section: "Kalendar" },
  StayPlanner: { page: "Vila", section: "Planer boravka" },
  HostExtras: { page: "Vila", section: "Oznake" },
  Pricelist: { page: "Cjenik", section: "Cjenik" },
  Payment_conditions: { page: "Cjenik", section: "Uvjeti plaćanja" },
  How_Reserve: { page: "Cjenik", section: "Kako rezervirati" },
  PriceTable: { page: "Cjenik", section: "Tablica cijena" },
  Environs: { page: "Okolica", section: "Okolica" },
  Contact: { page: "Kontakt", section: "Kontakt" },
  Events: { page: "Događaji", section: "Događaji" },
};

export function flattenStrings(value: unknown, prefix = ""): Record<string, string> {
  if (typeof value === "string") {
    return prefix ? { [prefix]: value } : {};
  }
  if (Array.isArray(value)) {
    return value.reduce<Record<string, string>>((acc, item, index) => {
      Object.assign(acc, flattenStrings(item, prefix ? `${prefix}.${index}` : String(index)));
      return acc;
    }, {});
  }
  if (value && typeof value === "object") {
    return Object.entries(value).reduce<Record<string, string>>((acc, [key, item]) => {
      Object.assign(acc, flattenStrings(item, prefix ? `${prefix}.${key}` : key));
      return acc;
    }, {});
  }
  return {};
}

export function applyOverrides<T>(base: T, overrides: Record<string, string>): T {
  const copy = structuredClone(base);
  for (const [path, value] of Object.entries(overrides)) {
    if (typeof value !== "string") continue;
    setString(copy, path, value);
  }
  return copy;
}

function setString(root: unknown, path: string, value: string) {
  const parts = path.split(".");
  let cursor: unknown = root;
  for (let index = 0; index < parts.length - 1; index += 1) {
    if (!cursor || typeof cursor !== "object") return;
    cursor = (cursor as Record<string, unknown>)[parts[index]];
  }
  if (!cursor || typeof cursor !== "object") return;
  const last = parts[parts.length - 1];
  const record = cursor as Record<string, unknown>;
  if (typeof record[last] === "string") record[last] = value;
}

export function buildCatalog(packs: Record<LocaleCode, unknown>): TextEntry[] {
  const flat = {
    hr: flattenStrings(packs.hr),
    en: flattenStrings(packs.en),
    de: flattenStrings(packs.de),
    it: flattenStrings(packs.it),
  };
  return Object.keys(flat.hr)
    .sort((a, b) => a.localeCompare(b))
    .map((key) => {
      const top = key.split(".")[0];
      const group = groups[top] ?? { page: "Ostalo", section: top };
      const hr = flat.hr[key] ?? "";
      return {
        key,
        page: group.page,
        section: group.section,
        label: hr.replace(/\s+/g, " ").trim().slice(0, 96) || key,
        hr,
        en: flat.en[key] ?? "",
        de: flat.de[key] ?? "",
        it: flat.it[key] ?? "",
      };
    });
}
