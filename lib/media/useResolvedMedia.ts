"use client";

import { useEffect, useState } from "react";
import { mediaCatalogs, type MediaCollection } from "@/lib/media/catalog";
import { resolveCollection, type RemoteMedia } from "@/lib/media/resolve";

export function useResolvedMedia<T extends { src: unknown; alt?: string }>(
  collection: MediaCollection,
  fallback: T[],
  locale: string
) {
  const [remote, setRemote] = useState<RemoteMedia[] | null>(null);

  useEffect(() => {
    let cancel = false;
    fetch(`/api/media?collection=${encodeURIComponent(collection)}&locale=${encodeURIComponent(locale)}`, {
      cache: "no-store",
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { items?: RemoteMedia[] } | null) => {
        if (!cancel) setRemote(data?.items ?? null);
      })
      .catch(() => undefined);
    return () => {
      cancel = true;
    };
  }, [collection, locale]);

  return resolveCollection(collection, fallback, remote, locale);
}

export function catalogFor(collection: MediaCollection) {
  return mediaCatalogs[collection];
}
