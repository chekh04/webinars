import type { Core } from "@strapi/strapi";
import {
  copyUidFields,
  getDefaultLocale,
  isAutoTranslatedUid,
  runInternal,
  translatableAttributes,
} from "../../../utils/auto-translate";

type RequestContext = {
  request: {
    body?: unknown;
    headers: Record<string, string | string[] | undefined>;
  };
  body?: unknown;
  unauthorized: (message?: string) => unknown;
  badRequest: (message?: string) => unknown;
  notFound: (message?: string) => unknown;
};

type BackfillBody = {
  contentType?: string;
  documentId?: string;
  locale?: string;
  data?: Record<string, unknown>;
};

export default ({ strapi }: { strapi: Core.Strapi }) => ({
  async backfill(ctx: RequestContext) {
    const secret = process.env.TRANSLATION_BACKFILL_SECRET;
    if (!secret || ctx.request.headers["x-backfill-secret"] !== secret) {
      return ctx.unauthorized();
    }

    const { contentType, documentId, locale, data } = (ctx.request.body ?? {}) as BackfillBody;
    if (
      !contentType ||
      !isAutoTranslatedUid(contentType) ||
      typeof documentId !== "string" ||
      typeof locale !== "string" ||
      !data ||
      typeof data !== "object"
    ) {
      return ctx.badRequest("expected { contentType, documentId, locale, data }");
    }

    const defaultLocale = await getDefaultLocale(strapi);
    if (locale === defaultLocale) {
      return ctx.badRequest("cannot backfill the default locale");
    }

    const documents = strapi.documents(contentType);
    const source = await documents.findOne({
      documentId,
      locale: defaultLocale,
      status: "published",
    });
    if (!source) {
      return ctx.notFound("source document not found");
    }

    const existing = (await documents.findOne({ documentId, locale })) as
      | { autoTranslated?: boolean }
      | null;
    if (existing && existing.autoTranslated !== true) {
      ctx.body = { skipped: "manual translation exists" };
      return;
    }

    const allowed = new Set(translatableAttributes(strapi, contentType).map((a) => a.name));
    const payload: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data)) {
      if (allowed.has(key)) payload[key] = value;
    }
    if (Object.keys(payload).length === 0) {
      return ctx.badRequest("no translatable fields in data");
    }
    copyUidFields(strapi, contentType, source as Record<string, unknown>, payload);
    payload.autoTranslated = true;

    await runInternal(contentType, documentId, locale, async () => {
      await documents.update({ documentId, locale, data: payload as never });
      await documents.publish({ documentId, locale });
    });

    strapi.log.info(`[translation-backfill] ${contentType} ${documentId} → ${locale}`);
    ctx.body = { ok: true };
  },
});
