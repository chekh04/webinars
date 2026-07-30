import { isMachineTranslationEnabled } from "@/lib/tolgee/mt";

const STRAPI_URL = process.env.STRAPI_URL ?? process.env.NEXT_PUBLIC_STRAPI_URL;
const BACKFILL_SECRET = process.env.TRANSLATION_BACKFILL_SECRET;

export type BackfillSpec = {
  contentType: string;
  fields: string[];
};

const sent = new Set<string>();

export function backfillTranslation(
  spec: BackfillSpec,
  original: Record<string, unknown>,
  translated: { documentId: string } & Record<string, unknown>,
  strapiLocale: string,
): void {
  if (!STRAPI_URL || !BACKFILL_SECRET || !isMachineTranslationEnabled()) return;

  const data: Record<string, unknown> = {};
  let changed = false;
  for (const field of spec.fields) {
    const value = translated[field];
    if (value === undefined || value === null) continue;
    data[field] = value;
    if (JSON.stringify(value) !== JSON.stringify(original[field])) changed = true;
  }
  // Nothing differs from the source locale — Tolgee is likely unreachable;
  // don't persist an untranslated copy
  if (!changed || Object.keys(data).length === 0) return;

  const key = `${spec.contentType}:${translated.documentId}:${strapiLocale}`;
  if (sent.has(key)) return;
  sent.add(key);

  void fetch(`${STRAPI_URL.replace(/\/$/, "")}/api/translation-backfill`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-backfill-secret": BACKFILL_SECRET,
    },
    body: JSON.stringify({
      contentType: spec.contentType,
      documentId: translated.documentId,
      locale: strapiLocale,
      data,
    }),
  })
    .then(async (res) => {
      if (!res.ok) {
        sent.delete(key);
        const body = await res.text();
        console.error(`[backfill] ${key} failed ${res.status}:`, body.slice(0, 300));
      }
    })
    .catch((err) => {
      sent.delete(key);
      console.error(`[backfill] ${key} exception:`, err);
    });
}
