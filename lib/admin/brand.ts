/** Swap these three values to reuse the same admin on another house. */
export const adminBrand = {
  name: "Villa Luxury Ulika",
  logoSrc: "/icon-192.png",
  accent: "#c2984c",
};

export const adminLocales = ["hr", "en", "de", "it"] as const;
export type AdminLocale = (typeof adminLocales)[number];

export const localeLabels: Record<AdminLocale, string> = {
  hr: "HR",
  en: "EN",
  de: "DE",
  it: "IT",
};
