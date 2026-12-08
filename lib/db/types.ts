export type TextRow = {
  key: string;
  page: string;
  section: string;
  label: string;
  hr: string;
  en: string;
  de: string;
  it: string;
};

export type MediaRow = {
  id: string;
  collection: string;
  position: number;
  src: string;
  avif: string;
  width: number;
  height: number;
  alt_hr: string;
  alt_en: string;
  alt_de: string;
  alt_it: string;
};

export type DayRow = {
  date: string;
  price: number | null;
  closed: boolean;
  minNights: number | null;
  note: string;
};

export type RuleRow = {
  id: string;
  label: string;
  kind: "default" | "window" | "easter";
  from: string;
  to: string;
  nights: number;
  sort: number;
};

export type SeasonRow = {
  id: string;
  name: string;
  start: string;
  end: string;
  price: number;
  sort: number;
};

export type ContentSource = "postgres" | "file" | "none";
