import type { Metadata } from "next";
import { getAllWebinars } from "@/lib/strapi/client";
import { WebinarBoard } from "@/components/WebinarBoard";
import { getLocale } from "@/lib/locale";
import type { Locale } from "@/lib/locale";
import { getTranslations } from "@/lib/i18n";
import { buildLocaleUrl, buildHreflangAlternates } from "@/lib/seo/metadata";
import { WEBINARS_BASE_PATH } from "@/lib/routes";
import type { WebinarEntity } from "@/lib/strapi/types";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getTranslations(locale);
  const canonical = buildLocaleUrl(WEBINARS_BASE_PATH, locale);
  const alternates = buildHreflangAlternates(WEBINARS_BASE_PATH);
  return {
    title: t.webinars.pageTitle,
    description: t.webinars.pageDescription,
    alternates: { canonical, ...alternates },
  };
}

async function loadWebinars(locale: Locale): Promise<WebinarEntity[]> {
  try {
    return await getAllWebinars(locale);
  } catch (err) {
    // Strapi unreachable, not yet permissioned, or empty — show an empty
    // listing rather than a crash. The cause is still logged for the operator.
    console.error("[webinars] failed to load, rendering empty listing:", err);
    return [];
  }
}

export default async function WebinarsPage() {
  const locale = await getLocale();
  const t = getTranslations(locale);
  const webinars = await loadWebinars(locale);

  return (
    <div
      style={{ maxWidth: "1280px", margin: "0 auto", display: "flex", flexDirection: "column" }}
      className="px-[var(--spacing-xl)] py-[var(--spacing-5xl)] md:px-[var(--spacing-6xl)] md:py-[var(--spacing-7xl)] gap-[var(--spacing-6xl)] w-full"
    >
      <header style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-lg)", maxWidth: "48rem" }}>
        <h1
          style={{ fontFamily: "'Switzer', sans-serif", fontWeight: 500, lineHeight: 1.2, letterSpacing: "-0.96px", color: "var(--gray-900)", margin: 0 }}
          className="text-[2.25rem] md:text-[3rem]"
        >
          {t.webinars.heading}
        </h1>
        <p
          style={{ fontFamily: "'Switzer', sans-serif", fontSize: "1.0625rem", lineHeight: 1.5, color: "var(--gray-500)", margin: 0 }}
        >
          {t.webinars.subheading}
        </p>
      </header>

      {webinars.length > 0 ? (
        <WebinarBoard
          webinars={webinars}
          locale={locale}
          labels={{
            upcoming: t.webinars.upcoming,
            past: t.webinars.past,
            noUpcoming: t.webinars.noUpcoming,
            noPast: t.webinars.noPast,
            filterByProduct: t.webinars.filterByProduct,
            filterByAudience: t.webinars.filterByAudience,
            filterAll: t.webinars.filterAll,
            card: {
              register: t.webinars.register,
              watchReplay: t.webinars.watchReplay,
              live: t.webinars.live,
              statusUpcoming: t.webinars.statusUpcoming,
              statusPast: t.webinars.statusPast,
            },
          }}
        />
      ) : (
        <p
          style={{ fontFamily: "'Switzer', sans-serif", fontSize: "0.875rem", color: "var(--gray-500)" }}
        >
          {t.webinars.noWebinars}
        </p>
      )}
    </div>
  );
}
