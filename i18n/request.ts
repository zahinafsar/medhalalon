import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";

const SUPPORTED = ["en", "bn"] as const;
export type AppLocale = (typeof SUPPORTED)[number];
export const DEFAULT_LOCALE: AppLocale = "en";
export const LOCALE_COOKIE = "medha-locale";

export async function getCurrentLocale(): Promise<AppLocale> {
  const c = await cookies();
  const v = c.get(LOCALE_COOKIE)?.value as AppLocale | undefined;
  return v && SUPPORTED.includes(v) ? v : DEFAULT_LOCALE;
}

export default getRequestConfig(async () => {
  const locale = await getCurrentLocale();
  const messages = (await import(`../messages/${locale}.json`)).default;
  return { locale, messages };
});
