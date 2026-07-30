import { getLocale } from "@/lib/locale";
import { getTranslations } from "@/lib/i18n";
import { HeaderClient } from "./HeaderClient";
import type { HeaderLabels, NavMenuItem } from "./HeaderClient";

export async function Header() {
  const locale = await getLocale();
  const t = getTranslations(locale);
  const parentSiteUrl = process.env.PARENT_SITE_URL ?? "";
  const apiUrl = process.env.API_URL ?? "";

  const labels: HeaderLabels = {
    signIn: t.header.signIn,
    logOut: t.header.logOut,
    settings: t.header.settings,
    workspace: t.header.workspace,
    buyerSpace: t.header.buyerSpace,
    sellerSpace: t.header.sellerSpace,
    backToMenu: t.nav.backToMenu,
    allCategories: t.nav.allCategories,
  };

  const navMenuItems: NavMenuItem[] = [
    {
      label: t.footer.sourcingSolutionsTitle,
      subMenu: [
        {
          items: [
            {
              title: t.footer.b2bMarketplace,
              description: t.nav.marketplaceDesc,
              iconName: "marketplace",
              href: `${parentSiteUrl}/b2bmarket`,
              theme: "products",
            },
            {
              title: t.footer.requestForQuotation,
              description: t.nav.rfqDesc,
              iconName: "rfq",
              href: `${parentSiteUrl}/sourcing-request/listing`,
              theme: "products",
            },
            {
              title: t.footer.unclaimedCargo,
              description: t.nav.unclaimedCargoDesc,
              iconName: "unclaimed-cargo",
              href: `${parentSiteUrl}/unclaimed-cargo-promo`,
              theme: "products",
            },
          ],
        },
      ],
    },
    {
      label: t.footer.logisticsSolutionsTitle,
      banner: { label: t.nav.logisticsOverview, href: `${parentSiteUrl}/logistics-promo` },
      subMenu: [
        {
          items: [
            {
              title: t.footer.freightCalculator,
              description: t.nav.freightCalculatorDesc,
              iconName: "freight-calculator",
              href: `${parentSiteUrl}/freight-calculator`,
              theme: "logistics",
            },
            {
              title: t.footer.loadCalculator,
              description: t.nav.loadCalculatorDesc,
              iconName: "load-calculator",
              href: "https://calculator.globy.com/load-calculator",
              theme: "logistics",
            },
            {
              title: t.footer.containerShippingCosts,
              description: t.nav.containerShippingCostsDesc,
              iconName: "container-costs",
              href: `${parentSiteUrl}/container-shipping-cost`,
              theme: "logistics",
            },
            {
              title: t.footer.containerTracking,
              description: t.nav.trackingDesc,
              iconName: "tracking",
              href: `${parentSiteUrl}/tracking`,
              theme: "logistics",
            },
          ],
        },
      ],
    },
    {
      label: t.footer.resourcesTitle,
      twoColumns: true,
      subMenu: [
        {
          sectionTitle: t.nav.resourcesCompany,
          items: [
            {
              title: t.footer.aboutGloby,
              description: t.nav.aboutGlobyDesc,
              iconName: "about",
              href: `${parentSiteUrl}/about-us`,
              theme: "products",
            },
            {
              title: t.footer.contactUs,
              description: t.nav.contactUsDesc,
              iconName: "contact",
              href: `${parentSiteUrl}/contact-us`,
              theme: "products",
            },
          ],
        },
        {
          sectionTitle: t.nav.resourcesNews,
          items: [
            {
              title: t.footer.industryInsights,
              description: t.nav.industryInsightsDesc,
              iconName: "insights",
              href: `${parentSiteUrl}/blog`,
              theme: "products",
            },
            {
              title: t.footer.eventCalendar,
              description: t.nav.tradeShowsDesc,
              iconName: "calendar",
              href: `${parentSiteUrl}/events-calendar`,
              theme: "products",
            },
          ],
        },
      ],
    },
  ];

  return (
    <HeaderClient
      parentSiteUrl={parentSiteUrl}
      apiUrl={apiUrl}
      signInUrl={`${parentSiteUrl}/auth/sign-in`}
      currentLocale={locale}
      labels={labels}
      navMenuItems={navMenuItems}
    />
  );
}
