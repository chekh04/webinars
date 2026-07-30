const TOLGEE_API_URL = (process.env.TOLGEE_API_URL ?? "https://app.tolgee.io").replace(/\/$/, "");
const TOLGEE_API_KEY = process.env.TOLGEE_API_KEY;
const TOLGEE_PROJECT_ID = process.env.TOLGEE_PROJECT_ID;

// language tag (e.g. "es-ES" or "es") → Tolgee internal language ID
const langIdCache = new Map<string, number>();
// `${text}||${targetTag}` → translated text
const translationCache = new Map<string, string>();

export function isMachineTranslationEnabled(): boolean {
  return Boolean(TOLGEE_API_KEY && TOLGEE_PROJECT_ID);
}

async function fetchLanguageId(tag: string): Promise<number | null> {
  if (langIdCache.has(tag)) return langIdCache.get(tag)!;

  const url = `${TOLGEE_API_URL}/v2/projects/${TOLGEE_PROJECT_ID}/languages?size=200`;
  const res = await fetch(url, { headers: { "X-API-Key": TOLGEE_API_KEY! } });

  if (!res.ok) {
    const body = await res.text();
    console.error(`[Tolgee] languages fetch failed ${res.status}:`, body.slice(0, 500));
    return null;
  }

  type TolgeeLang = { id: number; tag: string };
  const json = (await res.json()) as {
    _embedded?: { languages?: TolgeeLang[] };
  };

  const languages = json._embedded?.languages ?? [];
  for (const lang of languages) {
    langIdCache.set(lang.tag, lang.id);
  }

  // Exact match
  if (langIdCache.has(tag)) return langIdCache.get(tag)!;

  // Fallback: try the base language code (e.g. "es" when searching for "es-ES")
  const baseTag = tag.split("-")[0];
  if (baseTag !== tag && langIdCache.has(baseTag)) {
    const id = langIdCache.get(baseTag)!;
    langIdCache.set(tag, id);
    return id;
  }

  console.warn(`[Tolgee] no language found for tag "${tag}"`);
  return null;
}

/**
 * Translates `text` to `targetLocale` (Strapi/BCP-47 tag, e.g. "es-ES") via
 * Tolgee machine translation. Returns null when Tolgee is not configured or
 * the request fails — callers should fall back to the original text.
 */
export async function machineTranslate(
  text: string,
  targetLocale: string,
): Promise<string | null> {
  if (!isMachineTranslationEnabled() || !text.trim()) return null;

  const cacheKey = `${text}||${targetLocale}`;
  if (translationCache.has(cacheKey)) return translationCache.get(cacheKey)!;

  try {
    const langId = await fetchLanguageId(targetLocale);
    if (!langId) return null;

    const res = await fetch(
      `${TOLGEE_API_URL}/v2/projects/${TOLGEE_PROJECT_ID}/suggest/machine-translations`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": TOLGEE_API_KEY!,
        },
        body: JSON.stringify({ targetLanguageId: langId, baseText: text }),
      },
    );

    if (!res.ok) {
      const body = await res.text();
      console.error(`[Tolgee] MT request failed ${res.status}:`, body.slice(0, 500));
      return null;
    }

    const json = (await res.json()) as unknown;

    // Response shape: { machineTranslations: { AWS: "translated text", ... } }
    const mt = (json as Record<string, unknown>).machineTranslations;
    const output =
      mt && typeof mt === "object"
        ? (Object.values(mt as Record<string, unknown>)[0] as string | undefined) ?? null
        : null;

    if (output) translationCache.set(cacheKey, output);
    return output;
  } catch (err) {
    console.error("[Tolgee] MT exception:", err);
    return null;
  }
}
