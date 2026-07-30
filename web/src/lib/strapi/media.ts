import type { StrapiMedia } from "./types";

const strapiPublic =
  process.env.NEXT_PUBLIC_STRAPI_URL?.replace(/\/$/, "") ?? "";

/**
 * Builds an absolute URL for a Strapi media path. Client-safe (reads only the
 * public NEXT_PUBLIC_STRAPI_URL), so it can be used inside client components.
 */
export function absoluteMediaUrl(path?: string | null): string | undefined {
  if (!path) return undefined;
  if (path.startsWith("http")) return path;
  if (!strapiPublic) return undefined;
  return `${strapiPublic}${path.startsWith("/") ? "" : "/"}${path}`;
}

export function pickMediaUrl(
  media: StrapiMedia | null | undefined,
): string | undefined {
  if (!media) return undefined;
  const m = media as StrapiMedia & {
    data?: { attributes?: { url?: string } };
  };
  if (typeof m.url === "string" && m.url.length) return m.url;
  const nested = m.data?.attributes?.url;
  if (typeof nested === "string") return nested;
  const fmt = m.formats?.large?.url ?? m.formats?.medium?.url;
  return typeof fmt === "string" ? fmt : undefined;
}

export function pickMediaList(
  media:
    | StrapiMedia[]
    | { data: StrapiMedia[] }
    | null
    | undefined,
): StrapiMedia[] {
  if (!media) return [];
  if (Array.isArray(media)) return media;
  if (Array.isArray(media.data)) return media.data;
  return [];
}
