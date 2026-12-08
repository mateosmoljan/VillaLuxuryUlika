import { revalidatePath, revalidateTag } from "next/cache";
import { clearContentMemo } from "@/lib/content/messages";

const pages = ["", "/villa-luxury-ulika", "/pricelist", "/photogallery", "/surroundings", "/contact", "/events"];

export function publishSite() {
  clearContentMemo();
  try {
    revalidateTag("site-content");
  } catch {
    /* tag cache is optional */
  }
  for (const locale of ["hr", "en", "de", "it"]) {
    for (const page of pages) revalidatePath(`/${locale}${page}`);
  }
  revalidatePath("/api/calendar");
  revalidatePath("/api/media");
}
