import { readPack } from "@/lib/content/requestPack";

/** Messages for this request, including database overrides when the layout has published them. */
export function useLivePack(language?: string) {
  return readPack(language) as Record<string, any>;
}
