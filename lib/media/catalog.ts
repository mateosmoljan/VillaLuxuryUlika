import { villaPhotoAlt } from "@/lib/photoAlt";

export type MediaSeed = {
  id: string;
  src: string;
  width: number;
  height: number;
  alts: { hr: string; en: string; de: string; it: string };
};

function same(alt: string): MediaSeed["alts"] {
  return { hr: alt, en: alt, de: alt, it: alt };
}

export const heroCatalog: MediaSeed[] = [
  { id: "hero-1", src: "/assets/images/i/105.jpg", width: 1920, height: 1280, alts: same("Villa at night") },
  { id: "hero-2", src: "/assets/images/i/88.jpg", width: 1920, height: 1280, alts: same("Swimming pool") },
  { id: "hero-3", src: "/assets/images/i/70.jpg", width: 1920, height: 1280, alts: same("Jacuzzi") },
  { id: "hero-4", src: "/assets/images/i/137.jpg", width: 1920, height: 1280, alts: same("Outer dining table") },
];

export const propertyCatalog: MediaSeed[] = Array.from({ length: 50 }, (_, index) => {
  const number = index + 1;
  return {
    id: `property-${number}`,
    src: `/assets/images/i/${number}.jpg`,
    width: 1600,
    height: 1067,
    alts: {
      hr: villaPhotoAlt("hr", number),
      en: villaPhotoAlt("en", number),
      de: villaPhotoAlt("de", number),
      it: villaPhotoAlt("it", number),
    },
  };
});

const surroundings = [
  ["aquarium.jpg", "Aquarium Pula"],
  ["np-brijuni.jpg", "NP Brijuni"],
  ["aquacolors.jpg", "Aquacolors Porec"],
  ["arena.jpg", "Arena Pula"],
  ["istralandia.jpg", "Istralandia"],
  ["beach3.jpg", "Beach"],
  ["aquacolors2.jpg", "Aquacolors Porec"],
  ["aquacolors3.jpg", "Aquacolors Porec"],
  ["aquacolors4.jpg", "Aquacolors Porec"],
  ["aquarium2.jpg", "Aquarium Pula"],
  ["arena2.jpg", "Arena Pula"],
  ["beach.jpg", "Beach"],
  ["beach2.jpg", "Beach"],
  ["kamenjak.jpg", "Island Kamenjak"],
] as const;

export const surroundingsCatalog: MediaSeed[] = surroundings.map(([file, alt], index) => ({
  id: `surroundings-${index + 1}`,
  src: `/assets/images/${file}`,
  width: 1600,
  height: 1067,
  alts: same(alt),
}));

export const mediaCatalogs = {
  hero: heroCatalog,
  property: propertyCatalog,
  surroundings: surroundingsCatalog,
} as const;

export type MediaCollection = keyof typeof mediaCatalogs;

export const collectionLabels: Record<MediaCollection, string> = {
  hero: "Naslovnica",
  property: "Vila",
  surroundings: "Okolica",
};

export function allMediaSeeds(): { collection: MediaCollection; item: MediaSeed; position: number }[] {
  return (Object.keys(mediaCatalogs) as MediaCollection[]).flatMap((collection) =>
    mediaCatalogs[collection].map((item, position) => ({ collection, item, position }))
  );
}
