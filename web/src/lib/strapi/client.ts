import type { WebinarEntity, StrapiCollection } from "./types";
import type { Locale } from "@/lib/locale";
import { DEFAULT_LOCALE, toStrapiLocale } from "@/lib/locale";
import { translateWebinar } from "./translate";
import { backfillTranslation } from "./backfill";

const STRAPI_URL = process.env.STRAPI_URL ?? process.env.NEXT_PUBLIC_STRAPI_URL;
const STRAPI_TOKEN = process.env.STRAPI_API_TOKEN;

function strapiLoggingEnabled() {
  if (process.env.STRAPI_LOGGING === "0") return false;
  return (
    process.env.DEBUG_STRAPI === "1" ||
    process.env.DEBUG_STRAPI === "true" ||
    process.env.NODE_ENV === "development"
  );
}

function logStrapiRequest(method: string, url: string) {
  if (!strapiLoggingEnabled()) return;
  console.info(`[Strapi] → ${method} ${url}`);
}

function logStrapiOk(url: string, status: number, json: unknown) {
  if (!strapiLoggingEnabled()) return;
  if (
    json &&
    typeof json === "object" &&
    "data" in json &&
    Array.isArray((json as StrapiCollection<unknown>).data)
  ) {
    const n = (json as StrapiCollection<unknown>).data.length;
    console.info(`[Strapi] ← ${status} OK`, { url, items: n });
    return;
  }
  console.info(`[Strapi] ← ${status} OK`, { url, body: "non-list response" });
}

function logStrapiError(url: string, status: number, body: string) {
  console.error(`[Strapi] ← ${status}`, { url, body: body.slice(0, 1200) });
  if (status === 403) {
    console.error(
      "[Strapi] 403 Forbidden: enable find and findOne for Webinar (and upload find for images) under Settings → Users & Permissions → Roles → Public.",
    );
  }
}

function buildHeaders(): HeadersInit {
  const h: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (STRAPI_TOKEN) {
    h.Authorization = `Bearer ${STRAPI_TOKEN}`;
  }
  return h;
}

async function strapiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  if (!STRAPI_URL) {
    throw new Error("STRAPI_URL is not set");
  }
  const url = `${STRAPI_URL.replace(/\/$/, "")}/api${path}`;
  logStrapiRequest(init?.method ?? "GET", url);
  const res = await fetch(url, {
    ...init,
    headers: { ...buildHeaders(), ...init?.headers },
    next: init?.next,
  });
  if (!res.ok) {
    const text = await res.text();
    logStrapiError(url, res.status, text);
    throw new Error(`Strapi ${res.status}: ${text.slice(0, 500)}`);
  }
  const json = (await res.json()) as T;
  logStrapiOk(url, res.status, json);
  return json;
}

type FallbackSpec<T> = {
  contentType: string;
  fields: string[];
  translate: (item: T, targetStrapiLocale: string) => Promise<T>;
};

async function fetchSingleWithFallback<T extends { documentId: string }>(
  fetcher: (locale: Locale) => Promise<T | null>,
  locale: Locale,
  spec: FallbackSpec<T>,
): Promise<T | null> {
  const result = await fetcher(locale);
  if (result !== null || locale === DEFAULT_LOCALE) return result;

  const fallback = await fetcher(DEFAULT_LOCALE);
  if (!fallback) return null;

  const strapiLocale = toStrapiLocale(locale);
  const translated = await spec.translate(fallback, strapiLocale);
  backfillTranslation(spec, fallback, translated, strapiLocale);
  return translated;
}

/**
 * Merges per item instead of falling back all-or-nothing: once backfill has
 * persisted some (but not all) entries for a locale, the locale list is no
 * longer empty, yet the missing entries still need the translated fallback.
 */
async function fetchListWithFallback<T extends { documentId: string }>(
  fetcher: (locale: Locale) => Promise<T[]>,
  locale: Locale,
  spec: FallbackSpec<T>,
): Promise<T[]> {
  if (locale === DEFAULT_LOCALE) return fetcher(locale);

  const [localized, defaults] = await Promise.all([fetcher(locale), fetcher(DEFAULT_LOCALE)]);
  const localizedByDocumentId = new Map(localized.map((item) => [item.documentId, item]));
  const strapiLocale = toStrapiLocale(locale);

  const merged = await Promise.all(
    defaults.map(async (item) => {
      const existing = localizedByDocumentId.get(item.documentId);
      if (existing) return existing;
      const translated = await spec.translate(item, strapiLocale);
      backfillTranslation(spec, item, translated, strapiLocale);
      return translated;
    }),
  );

  const defaultIds = new Set(defaults.map((item) => item.documentId));
  const localizedOnly = localized.filter((item) => !defaultIds.has(item.documentId));
  return [...merged, ...localizedOnly];
}

const WEBINAR_SPEC: FallbackSpec<WebinarEntity> = {
  contentType: "api::webinar.webinar",
  fields: ["title", "excerpt", "speakerTitle", "seoTitle", "seoDescription", "description"],
  translate: translateWebinar,
};

export async function getAllWebinars(locale: Locale = DEFAULT_LOCALE): Promise<WebinarEntity[]> {
  return fetchListWithFallback(async (l) => {
    const qs = new URLSearchParams({
      populate: "*",
      sort: "startDateTime:desc",
      locale: toStrapiLocale(l),
      "pagination[pageSize]": "200",
    });
    const res = await strapiFetch<StrapiCollection<WebinarEntity>>(
      `/webinars?${qs.toString()}`,
      { next: { revalidate: 60, tags: [`webinars-${l}`] } },
    );
    return res.data ?? [];
  }, locale, WEBINAR_SPEC);
}

export async function getWebinarBySlug(
  slug: string,
  locale: Locale = DEFAULT_LOCALE,
): Promise<WebinarEntity | null> {
  return fetchSingleWithFallback(async (l) => {
    const qs = new URLSearchParams({
      populate: "*",
      "filters[slug][$eq]": slug,
      locale: toStrapiLocale(l),
    });
    const res = await strapiFetch<StrapiCollection<WebinarEntity>>(
      `/webinars?${qs.toString()}`,
      { next: { revalidate: 60, tags: [`webinar-${slug}-${l}`] } },
    );
    return res.data?.[0] ?? null;
  }, locale, WEBINAR_SPEC);
}
