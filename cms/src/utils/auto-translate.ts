import type { Core, Modules } from "@strapi/strapi";
import { isMachineTranslationEnabled, machineTranslate } from "./tolgee";

export const AUTO_TRANSLATED_UIDS = [
  "api::webinar.webinar",
] as const;

export type AutoTranslatedUid = (typeof AUTO_TRANSLATED_UIDS)[number];

export function isAutoTranslatedUid(uid: string): uid is AutoTranslatedUid {
  return (AUTO_TRANSLATED_UIDS as readonly string[]).includes(uid);
}

type EntityData = Record<string, unknown>;
type BlockNode = Record<string, unknown>;

type LocalesService = {
  getDefaultLocale: () => Promise<string>;
  find: () => Promise<Array<{ code: string }>>;
};

function localesService(strapi: Core.Strapi): LocalesService {
  return strapi.plugin("i18n").service("locales") as LocalesService;
}

let defaultLocalePromise: Promise<string> | null = null;

export function getDefaultLocale(strapi: Core.Strapi): Promise<string> {
  defaultLocalePromise ??= localesService(strapi).getDefaultLocale();
  return defaultLocalePromise;
}

/**
 * Marks documents-service operations issued by the auto-translation itself, so
 * the middleware can tell them apart from manual edits made in the admin.
 */
const internalOps = new Set<string>();

function opKey(uid: string, documentId: string, locale: string): string {
  return `${uid}:${documentId}:${locale}`;
}

export async function runInternal<T>(
  uid: string,
  documentId: string,
  locale: string,
  fn: () => Promise<T>,
): Promise<T> {
  const key = opKey(uid, documentId, locale);
  internalOps.add(key);
  try {
    return await fn();
  } finally {
    internalOps.delete(key);
  }
}

type TranslatableAttribute = { name: string; type: "string" | "text" | "blocks" };

type AttributeShape = { type?: string; pluginOptions?: { i18n?: { localized?: boolean } } };

function attributesOf(strapi: Core.Strapi, uid: AutoTranslatedUid): Record<string, AttributeShape> {
  return strapi.contentTypes[uid].attributes as Record<string, AttributeShape>;
}

export function translatableAttributes(
  strapi: Core.Strapi,
  uid: AutoTranslatedUid,
): TranslatableAttribute[] {
  return Object.entries(attributesOf(strapi, uid))
    .filter(
      ([, attr]) =>
        attr.pluginOptions?.i18n?.localized === true &&
        (attr.type === "string" || attr.type === "text" || attr.type === "blocks"),
    )
    .map(([name, attr]) => ({ name, type: attr.type as TranslatableAttribute["type"] }));
}

/**
 * uid fields (slug) are not shared across locales by Strapi — a new locale
 * version would get a slug regenerated from the translated target field, so
 * they must be copied from the source locale explicitly.
 */
export function uidAttributeNames(strapi: Core.Strapi, uid: AutoTranslatedUid): string[] {
  return Object.entries(attributesOf(strapi, uid))
    .filter(([, attr]) => attr.type === "uid")
    .map(([name]) => name);
}

export function copyUidFields(
  strapi: Core.Strapi,
  uid: AutoTranslatedUid,
  source: Record<string, unknown>,
  data: Record<string, unknown>,
): void {
  for (const name of uidAttributeNames(strapi, uid)) {
    if (typeof source[name] === "string") data[name] = source[name];
  }
}

async function translateText(text: string, locale: string): Promise<string> {
  return (await machineTranslate(text, locale)) ?? text;
}

async function walkNode(node: BlockNode, locale: string): Promise<BlockNode> {
  const out: BlockNode = { ...node };

  if (node.type === "text" && typeof node.text === "string" && node.text.trim()) {
    out.text = await translateText(node.text, locale);
  }

  if (Array.isArray(node.children)) {
    out.children = await Promise.all(
      (node.children as BlockNode[]).map((child) => walkNode(child, locale)),
    );
  }

  return out;
}

export async function translateEntityFields(
  strapi: Core.Strapi,
  uid: AutoTranslatedUid,
  source: EntityData,
  targetLocale: string,
): Promise<EntityData> {
  const data: EntityData = {};

  await Promise.all(
    translatableAttributes(strapi, uid).map(async ({ name, type }) => {
      const value = source[name];
      if (type === "blocks") {
        if (Array.isArray(value)) {
          data[name] = await Promise.all(
            (value as BlockNode[]).map((block) => walkNode(block, targetLocale)),
          );
        }
        return;
      }
      if (typeof value === "string" && value.trim()) {
        data[name] = await translateText(value, targetLocale);
      }
    }),
  );

  return data;
}

async function syncLocalizations(
  strapi: Core.Strapi,
  uid: AutoTranslatedUid,
  documentId: string,
): Promise<void> {
  if (!isMachineTranslationEnabled()) {
    strapi.log.warn("[auto-translate] skipped: TOLGEE_API_KEY / TOLGEE_PROJECT_ID not configured");
    return;
  }

  const documents = strapi.documents(uid);
  const defaultLocale = await getDefaultLocale(strapi);
  const source = (await documents.findOne({
    documentId,
    locale: defaultLocale,
    status: "published",
  })) as EntityData | null;
  if (!source) {
    strapi.log.warn(`[auto-translate] skipped: no published ${defaultLocale} version of ${uid} ${documentId}`);
    return;
  }

  const locales = await localesService(strapi).find();
  const targets = locales.map((l) => l.code).filter((code) => code !== defaultLocale);
  if (targets.length === 0) {
    strapi.log.warn("[auto-translate] skipped: no additional locales configured in Settings → Internationalization");
    return;
  }
  strapi.log.info(`[auto-translate] ${uid} ${documentId}: syncing ${targets.join(", ")}`);

  for (const locale of targets) {
    try {
      const existing = (await documents.findOne({ documentId, locale })) as EntityData | null;
      if (existing && existing.autoTranslated !== true) {
        strapi.log.info(`[auto-translate] ${uid} ${documentId} → ${locale}: manual translation, skipped`);
        continue;
      }

      const data = await translateEntityFields(strapi, uid, source, locale);
      const translatedSomething = Object.entries(data).some(
        ([name, value]) => JSON.stringify(value) !== JSON.stringify(source[name]),
      );
      if (!translatedSomething) {
        // Tolgee unreachable or returned originals — don't persist an English copy
        strapi.log.warn(`[auto-translate] ${uid} ${documentId} → ${locale}: translation unavailable, skipped`);
        continue;
      }
      copyUidFields(strapi, uid, source, data);
      data.autoTranslated = true;

      await runInternal(uid, documentId, locale, async () => {
        await documents.update({ documentId, locale, data: data as never });
        await documents.publish({ documentId, locale });
      });
      strapi.log.info(`[auto-translate] ${uid} ${documentId} → ${locale}`);
    } catch (err) {
      strapi.log.error(`[auto-translate] ${uid} ${documentId} → ${locale} failed: ${String(err)}`);
    }
  }
}

export function autoTranslateMiddleware(strapi: Core.Strapi): Modules.Documents.Middleware.Middleware {
  return async (ctx, next) => {
    if (!isAutoTranslatedUid(ctx.uid)) return next();

    const params = ctx.params as {
      locale?: string | null;
      documentId?: string;
      data?: EntityData;
    };
    const defaultLocale = await getDefaultLocale(strapi);
    const locale = params.locale ?? defaultLocale;
    const isDefaultLocale = locale === defaultLocale || locale === "*";

    if (
      (ctx.action === "create" || ctx.action === "update") &&
      !isDefaultLocale &&
      params.data &&
      !(params.documentId && internalOps.has(opKey(ctx.uid, params.documentId, locale)))
    ) {
      // A manual edit of a non-default locale takes ownership: stop auto-updating it
      params.data.autoTranslated = false;
    }

    const result = await next();

    if (ctx.action === "publish") {
      strapi.log.info(
        `[auto-translate] publish: ${ctx.uid} documentId=${params.documentId ?? "?"} locale=${params.locale ?? "(default)"}`,
      );
    }

    // Drafts are never translated — only publishing the default locale triggers a sync
    if (ctx.action === "publish" && isDefaultLocale) {
      const documentId =
        params.documentId ?? (result as { documentId?: string } | null)?.documentId;
      if (documentId) {
        const uid = ctx.uid;
        // The middleware runs inside the publish DB transaction. Deferring via
        // onCommit both waits for the data to be committed and detaches the
        // fire-and-forget sync from a transaction that will already be closed.
        await strapi.db.transaction(async ({ onCommit }) => {
          onCommit(() => {
            void syncLocalizations(strapi, uid, documentId).catch((err) => {
              strapi.log.error(`[auto-translate] sync failed for ${uid} ${documentId}: ${String(err)}`);
            });
          });
        });
      }
    }

    return result;
  };
}
