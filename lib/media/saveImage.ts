import { promises as fs } from "fs";
import path from "path";
import sharp from "sharp";
import { put } from "@vercel/blob";
import { newId } from "@/lib/db/store";
import { publicMediaToken, removePublicBlob } from "@/lib/media/blobMedia";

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

  const token = await publicMediaToken();
  if (token) {
    const web = await put(`media/${id}.webp`, webp, {
      access: "public",
      token,
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "image/webp",
    });
    try {
      const av = await put(`media/${id}.avif`, avif, {
        access: "public",
        token,
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: "image/avif",
      });
      return { src: web.url, avif: av.url, ...size };
    } catch (error) {
      await removePublicBlob(web.url, token);
      throw error;
    }
  }

  if (process.env.VERCEL) {
    throw new Error("Slike: spremanje ne radi.");
  }

  const dir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, `${id}.webp`), webp);
  await fs.writeFile(path.join(dir, `${id}.avif`), avif);
  return { src: `/uploads/${id}.webp`, avif: `/uploads/${id}.avif`, ...size };
}
