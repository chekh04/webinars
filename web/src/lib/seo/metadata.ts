import type { Metadata } from "next";
import type { Locale } from "@/lib/locale";
import { LOCALES } from "@/lib/locale";

export { absoluteMediaUrl } from "@/lib/strapi/media";

const siteUrl =
  process.env.PARENT_SITE_URL?.replace(/\/$/, "") ??
  "https://dev.globy.com";

const HREFLANG_MAP: Record<Locale, string> = {
  en: "en",
  es: "es",
  pt: "pt",
  cn: "zh-Hans",
  tr: "tr",
};

export function buildLocaleUrl(path: string, locale: Locale): string {
  try {
    const base = new URL(siteUrl);
    const hostname = base.hostname;
    const parts = hostname.split(".");
    const envPrefix = parts.length > 2 ? parts[0] : "";
    const rootDomain = parts.length > 2 ? parts.slice(1).join(".") : hostname;

    if (locale === "en") {
      const enSubdomain = envPrefix ? `${envPrefix}.${rootDomain}` : rootDomain;
      return `${base.protocol}//${enSubdomain}${path}`;
    }

    const localeSubdomain = envPrefix
      ? `${envPrefix}-${locale}.${rootDomain}`
      : `${locale}.${rootDomain}`;
    return `${base.protocol}//${localeSubdomain}${path}`;
  } catch {
    return `${siteUrl}${path}`;
  }
}

export function buildHreflangAlternates(
  path: string,
): Metadata["alternates"] {
  const languages: Record<string, string> = {};
  for (const locale of LOCALES) {
    languages[HREFLANG_MAP[locale]] = buildLocaleUrl(path, locale);
  }
  languages["x-default"] = buildLocaleUrl(path, "en");
  return { languages };
}

export function siteMetadata(): Metadata {
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: "Webinars | Globy",
      template: "%s | Globy",
    },
    description:
      "Join our live webinars or browse on-demand replays to stay informed about global trade, sourcing and logistics.",
  };
}
