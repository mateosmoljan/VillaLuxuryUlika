"use client";

import { setClientPack } from "@/lib/content/requestPack";

export default function PackBridge({
  messages,
  children,
}: {
  messages: Record<string, unknown>;
  children: React.ReactNode;
}) {
  if (typeof window !== "undefined") setClientPack(messages);
  return children;
}
