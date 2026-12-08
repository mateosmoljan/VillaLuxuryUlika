import { notFound } from "next/navigation";
import { getRequestConfig } from "next-intl/server";
import { loadLocaleMessages } from "@/lib/content/messages";

const locales = ["en", "de", "hr", "it"];

export default getRequestConfig(async ({ locale }) => {
  if (!locales.includes(locale as string)) notFound();
  return {
    messages: (await loadLocaleMessages(locale as string)) as Record<string, any>,
  };
});
