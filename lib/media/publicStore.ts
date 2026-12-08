/** Pick the token that can store photos visitors are allowed to open. */
export function resolveMediaToken(
  mediaToken: string | undefined,
  sharedToken: string | undefined,
  sharedIsPublic: boolean
): string | null {
  const media = mediaToken?.trim() || "";
  if (media) return media;
  const shared = sharedToken?.trim() || "";
  if (shared && sharedIsPublic) return shared;
  return null;
}

export function isPrivateStoreError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? "");
  return /private store/i.test(message) || /cannot use public access/i.test(message);
}
