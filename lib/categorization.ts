type categorization = {
  value: string;
  title?: string;
};

type DataObject = {
  data: categorization[];
};

import { useLivePack } from "@/lib/content/useLivePack";
import enData from "@/messages/en.json";
import deData from "@/messages/de.json";
import hrData from "@/messages/hr.json";
import itData from "@/messages/it.json";

const capacity: Record<string, string> = {
  en: "8 persons",
  hr: "8 osoba",
  de: "8 Personen",
  it: "8 persone",
};

export const Categorization: categorization[] = [
  { value: "⭐⭐⭐⭐⭐" },
  { value: "8 persons" },
  // { value: "520 m²" },
  // { value: "2500 m²" },
];

const replaceCategorization = (data: categorization[], title: string[]) => {
  return data.map((location, index) => ({
    ...location,
    title: title[index],
  }));
};

// Define the data object
export const CategorizationDataEn: DataObject = {
  data: replaceCategorization(Categorization, enData.Categorization.title),
};

// You can also define a separate object for German translations if needed
export const CategorizationDataDE: DataObject = {
  data: replaceCategorization(Categorization, deData.Categorization.title),
};

export const CategorizationDataHR: DataObject = {
  data: replaceCategorization(Categorization, hrData.Categorization.title),
};

export const CategorizationDataIT: DataObject = {
  data: replaceCategorization(Categorization, itData.Categorization.title),
};

export function getCategorizationData(language?: string): DataObject {
  const pack = useLivePack(language);
  const capacity = pack.HostExtras?.capacity || "8 persons";
  const stars = pack.HostExtras?.stars || "⭐⭐⭐⭐⭐";
  return {
    data: replaceCategorization(
      [{ value: stars }, { value: capacity }],
      pack.Categorization.title
    ),
  };
}

