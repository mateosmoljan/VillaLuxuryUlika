import { mediaCatalogs, type MediaCollection, type MediaSeed } from "@/lib/media/catalog";

export type RemoteMedia = {
  id: string;
  src: string;
  alt: string;
  width?: number;
  height?: number;
};

export function resolveCollection<T extends { src: unknown; alt?: string }>(
  collection: MediaCollection,
  fallback: T[],
  remote: RemoteMedia[] | null,
  locale: string
): (T & { altOverride?: string; width?: number; height?: number })[] {
  const catalog = mediaCatalogs[collection] as MediaSeed[];
  if (!remote || remote.length === 0) return fallback;
  const lang = locale === "hr" || locale === "de" || locale === "it" ? locale : "en";
  const unchanged =
    remote.length === catalog.length &&
    remote.every((item, index) => {
      const seed = catalog[index];
      return item.id === seed.id && item.src === seed.src && item.alt === seed.alts[lang];
    });
  if (unchanged) return fallback;

  return remote.map((item) => {
    const index = catalog.findIndex((seed) => seed.id === item.id);
    const seed = index >= 0 ? catalog[index] : undefined;
    const original = seed && item.src === seed.src ? fallback[index] : undefined;
    const altOverride = seed && item.alt === seed.alts[lang] ? undefined : item.alt;
    if (original) {
      return {
        ...original,
        alt: altOverride ?? original.alt,
        altOverride,
        width: item.width,
        height: item.height,
      };
    }
    return {
      src: item.src,
      alt: item.alt,
      altOverride: item.alt,
      width: item.width || 1600,
      height: item.height || 1067,
    } as T & { altOverride?: string; width?: number; height?: number };
  });
}
