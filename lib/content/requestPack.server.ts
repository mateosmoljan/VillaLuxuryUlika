import { AsyncLocalStorage } from "async_hooks";
import { bindServerPack } from "@/lib/content/requestPack";

const packs = new AsyncLocalStorage<Record<string, unknown>>();
bindServerPack(() => packs.getStore() ?? null);

export function enterPack(messages: Record<string, unknown>) {
  packs.enterWith(messages);
}
