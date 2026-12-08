import { del, put } from "@vercel/blob";
import { isPrivateStoreError, resolveMediaToken } from "@/lib/media/publicStore";

const known = new Map<string, boolean>();

async function storeAllowsPublic(token: string): Promise<boolean> {
  const cached = known.get(token);
  if (cached !== undefined) return cached;
  try {
    const probe = await put("media/access-probe.txt", "ok", {
      access: "public",
      token,
      addRandomSuffix: true,
      contentType: "text/plain",
    });
    await del(probe.url, { token }).catch(() => undefined);
    known.set(token, true);
    return true;
  } catch (error) {
    if (isPrivateStoreError(error)) known.set(token, false);
    return false;
  }
}

/** Token for gallery files, or null when no public store is available. */
export async function publicMediaToken(): Promise<string | null> {
  const media = process.env.BLOB_MEDIA_READ_WRITE_TOKEN;
  const shared = process.env.BLOB_READ_WRITE_TOKEN;
  if (media?.trim()) {
    return (await storeAllowsPublic(media.trim())) ? media.trim() : null;
  }
  if (!shared?.trim()) return null;
  const sharedPublic = await storeAllowsPublic(shared.trim());
  return resolveMediaToken(media, shared, sharedPublic);
}

export async function mediaUploadsWork(): Promise<boolean> {
  if (await publicMediaToken()) return true;
  return !process.env.VERCEL;
}

export async function removePublicBlob(url: string, token: string) {
  if (!url) return;
  await del(url, { token }).catch(() => undefined);
}
