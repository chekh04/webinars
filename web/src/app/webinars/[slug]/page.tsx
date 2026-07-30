import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getWebinarBySlug } from "@/lib/strapi/client";
import { WebinarDetail } from "@/components/WebinarDetail";
import { getLocale } from "@/lib/locale";
import type { Locale } from "@/lib/locale";
import { getTranslations } from "@/lib/i18n";
import { buildLocaleUrl, buildHreflangAlternates } from "@/lib/seo/metadata";
import { WEBINAR_ROUTES } from "@/lib/routes";
import type { WebinarEntity } from "@/lib/strapi/types";

export const dynamic = "force-dynamic";

type Params = { slug: string };

async function loadWebinar(slug: string, locale: Locale): Promise<WebinarEntity | null> {
  try {
    return await getWebinarBySlug(slug, locale);
  } catch (err) {
    console.error(`[webinar:${slug}] failed to load:`, err);
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const webinar = await loadWebinar(slug, locale);
  if (!webinar) return { title: "Webinar not found" };

  const title = webinar.seoTitle?.trim() || webinar.title;
  const description = webinar.seoDescription?.trim() || webinar.excerpt?.trim() || undefined;
  const path = WEBINAR_ROUTES.detail(slug);
  const canonical = buildLocaleUrl(path, locale);
  const alternates = buildHreflangAlternates(path);

  return {
    title,
    description,
    alternates: { canonical, ...alternates },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "article",
    },
  };
}

export default async function WebinarDetailPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const locale = await getLocale();
  const t = getTranslations(locale);
  const webinar = await loadWebinar(slug, locale);

  if (!webinar) notFound();

  return (
    <div
      style={{ maxWidth: "1280px", margin: "0 auto", width: "100%" }}
      className="px-[var(--spacing-xl)] py-[var(--spacing-5xl)] md:px-[var(--spacing-6xl)] md:py-[var(--spacing-7xl)]"
    >
      <WebinarDetail
        webinar={webinar}
        locale={locale}
        labels={{
          backToWebinars: t.webinars.backToWebinars,
          speakerLabel: t.webinars.speakerLabel,
          aboutLabel: t.webinars.aboutLabel,
          register: t.webinars.register,
          live: t.webinars.live,
          statusUpcoming: t.webinars.statusUpcoming,
          statusPast: t.webinars.statusPast,
          downloadSlides: t.webinars.downloadSlides,
        }}
      />
    </div>
  );
}
