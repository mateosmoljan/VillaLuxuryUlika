import { promises as fs } from "fs";
import path from "path";
import sharp from "sharp";
import { put } from "@vercel/blob";
import { blobConfigured, newId } from "@/lib/db/store";

const MAX_EDGE = 2400;

export async function saveImage(file: Buffer) {
  const rotated = sharp(file).rotate();
  const meta = await rotated.metadata();
  const width = Math.min(meta.width || MAX_EDGE, MAX_EDGE);
  const webp = await sharp(file).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
  const avif = await sharp(file).rotate().resize({ width, withoutEnlargement: true }).avif({ quality: 50 }).toBuffer();
  const info = await sharp(webp).metadata();
  const id = newId("img");
  const size = { width: info.width || width, height: info.height || Math.round(width * 0.67) };

  if (blobConfigured()) {
    const token = process.env.BLOB_READ_WRITE_TOKEN;
    const web = await put(`media/${id}.webp`, webp, {
      access: "public",
      token,
      addRandomSuffix: false,
      contentType: "image/webp",
    });
    const av = await put(`media/${id}.avif`, avif, {
      access: "public",
      token,
      addRandomSuffix: false,
      contentType: "image/avif",
    });
    return { src: web.url, avif: av.url, ...size };
  }

  if (process.env.VERCEL) {
    throw new Error("BLOB_READ_WRITE_TOKEN nije postavljen. Spoji Vercel Blob na projekt.");
  }

  const dir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, `${id}.webp`), webp);
  await fs.writeFile(path.join(dir, `${id}.avif`), avif);
  return { src: `/uploads/${id}.webp`, avif: `/uploads/${id}.avif`, ...size };
}
