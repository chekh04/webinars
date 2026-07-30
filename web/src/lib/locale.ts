import { headers } from "next/headers";

export type Locale = "en" | "es" | "pt" | "cn" | "tr";

export const LOCALES = ["en", "es", "pt", "cn", "tr"] as const satisfies Locale[];

export const DEFAULT_LOCALE: Locale = "en";

/**
 * Maps app locale codes (used in subdomains/cookies) to Strapi's BCP-47 locale codes.
 * Check your Strapi admin → Settings → Internationalization to verify the exact codes
 * and update this map if they differ (e.g. pt-PT vs pt-BR, zh-CN vs zh).
 */
const STRAPI_LOCALE_MAP: Record<Locale, string> = {
  en: "en",
  es: "es",
  pt: "pt",
  cn: "zh",
  tr: "tr",
};

export function toStrapiLocale(locale: Locale): string {
  return STRAPI_LOCALE_MAP[locale];
}

/**
 * Extracts locale from a hostname.
 *   dev-es.globy.com → es,  es.globy.com → es,  dev.globy.com → en
 */
export function localeFromHostname(hostname: string): Locale {
  const subdomain = hostname.split(":")[0].split(".")[0];

  const dashIdx = subdomain.lastIndexOf("-");
  if (dashIdx > 0) {
    const candidate = subdomain.slice(dashIdx + 1);
    if ((LOCALES as readonly string[]).includes(candidate)) {
      return candidate as Locale;
    }
  }

  if ((LOCALES as readonly string[]).includes(subdomain)) {
    return subdomain as Locale;
  }

  return DEFAULT_LOCALE;
}

/**
 * Resolves the request locale. Self-sufficient — does not require middleware:
 *   1. x-locale  (set by middleware, also covers ?locale= override + cookie)
 *   2. x-forwarded-host  (real host when behind a reverse proxy / Cloudflare)
 *   3. host
 */
export async function getLocale(): Promise<Locale> {
  const headersList = await headers();

  const explicit = headersList.get("x-locale");
  if (explicit && (LOCALES as readonly string[]).includes(explicit)) {
    return explicit as Locale;
  }

  const host = headersList.get("x-forwarded-host") ?? headersList.get("host") ?? "";
  return localeFromHostname(host);
}
