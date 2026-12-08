import hr from "@/messages/hr.json";
import en from "@/messages/en.json";
import de from "@/messages/de.json";
import it from "@/messages/it.json";
import { extraMessages } from "@/lib/content/extra";

const files = { hr, en, de, it } as const;
let clientPack: Record<string, unknown> | null = null;
let readServer: () => Record<string, unknown> | null = () => null;

export function bindServerPack(read: () => Record<string, unknown> | null) {
  readServer = read;
}

export function setClientPack(messages: Record<string, unknown>) {
  clientPack = messages;
}

export function readPack(language?: string) {
  const live = typeof window === "undefined" ? readServer() : clientPack;
  if (live) return live;
  const code = language === "hr" || language === "de" || language === "it" ? language : "en";
  return { ...files[code], ...extraMessages(code) };
}
