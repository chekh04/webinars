import { getLocale } from "@/lib/locale";
import { getTranslations } from "@/lib/i18n";
import type { Translations } from "@/lib/i18n";
import { FooterMobileNav } from "./FooterMobileNav";
import GlobyLogo from "@/assets/icons/word-logo.svg";
import LinkedInIcon from "@/assets/icons/linkedin-social.svg";
import FacebookIcon from "@/assets/icons/facebook-social.svg";
import YoutubeIcon from "@/assets/icons/youtube-social.svg";
import TwitterIcon from "@/assets/icons/twitter-social.svg";
import "./Footer.scss";

const GLOBY_BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "";

const SOCIALS = [
  { href: "https://www.linkedin.com/company/globy-b2bplatform", Icon: LinkedInIcon, label: "LinkedIn" },
  { href: "https://www.facebook.com/globy.platform", Icon: FacebookIcon, label: "Facebook" },
  { href: "https://www.youtube.com/channel/UCiQkM2ypxPbt6Ufl_ON0eaw", Icon: YoutubeIcon, label: "YouTube" },
  { href: "https://twitter.com/Globy_platform", Icon: TwitterIcon, label: "X (Twitter)" },
];

function getNavItems(t: Translations) {
  return [
    {
      title: t.footer.sourcingSolutionsTitle,
      links: [
        { label: t.footer.b2bMarketplace, href: `${GLOBY_BASE}/b2bmarket` },
        // { label: t.footer.requestForQuotation, href: `${GLOBY_BASE}/b2bmarket`, external: false, targetBlank: false },
        { label: t.footer.unclaimedCargo, href: `${GLOBY_BASE}/unclaimed-cargo-promo` },
      ],
    },
    {
      title: t.footer.logisticsSolutionsTitle,
      links: [
        { label: t.footer.freightCalculator, href: `${GLOBY_BASE}/freight-calculator` },
        { label: t.footer.loadCalculator, href: "https://calculator.globy.com/load-calculator", external: true, targetBlank: false },
        { label: t.footer.containerShippingCosts, href: `${GLOBY_BASE}/container-shipping-cost` },
        { label: t.footer.containerTracking, href: `${GLOBY_BASE}/tracking`, external: true, targetBlank: false },
      ],
    },
    {
      title: t.footer.companyTitle,
      links: [
        { label: t.footer.aboutGloby, href: `${GLOBY_BASE}/about-us` },
        { label: t.footer.contactUs, href: `${GLOBY_BASE}/contact-us` },
      ],
    },
    {
      title: t.footer.resourcesTitle,
      links: [
        { label: t.footer.industryInsights, href: `${GLOBY_BASE}/blog` },
        { label: t.footer.eventCalendar, href: `${GLOBY_BASE}/events-calendar` },
      ],
    },
    {
      title: t.footer.opportunitiesTitle,
      links: [
        { label: t.footer.forSuppliers, href: `${GLOBY_BASE}/market-promo` },
        { label: t.footer.forLogisticsProviders, href: "https://logistics.globy.com/platform-promo", external: true, targetBlank: true },
        { label: t.footer.forBusinessEvents, href: `${GLOBY_BASE}/events-calendar` },
      ],
    },
  ];
}

function getTermsLinks(t: Translations) {
  return [
    { label: t.footer.terms, href: `${GLOBY_BASE}/terms-and-conditions` },
    { label: t.footer.privacy, href: `${GLOBY_BASE}/privacy-policy` },
    { label: t.footer.cookies, href: `${GLOBY_BASE}/cookie-policy` },
  ];
}

export async function Footer() {
  const locale = await getLocale();
  const t = getTranslations(locale);

  const navItems = getNavItems(t);
  const termsLinks = getTermsLinks(t);
  const currentYear = new Date().getFullYear();
  const copyright = t.footer.allRightsReserved.replace("{year}", String(currentYear));

  return (
    <footer className="footer">
      <div className="footer__container">
        <div className="footer__heading">
          <div className="footer__heading-content">
            <GlobyLogo aria-label="Globy" />
            <p className="footer__heading-title">{t.footer.description}</p>
          </div>
          <div className="footer__socials">
            {SOCIALS.map(({ href, Icon, label }) => (
              <a
                key={href}
                href={href}
                className="footer__social-wrap"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
              >
                <Icon className="footer__social-icon" aria-hidden />
              </a>
            ))}
          </div>
        </div>

        <div className="footer__links">
          {navItems.map((nav) => (
            <div key={nav.title} className="footer__nav">
              <p className="footer__nav-title">{nav.title}</p>
              <div className="footer__nav-links">
                {nav.links.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    className="footer__section-link"
                    target={link.targetBlank ? "_blank" : undefined}
                    rel={link.external ? "noopener noreferrer" : undefined}
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>

        <FooterMobileNav items={navItems} />

        <div className="footer__bottom">
          <p className="footer__bottom-copyright">{copyright}</p>
          <div className="footer__bottom-links">
            {termsLinks.map((link) => (
              <a key={link.label} href={link.href} className="footer__terms-link">
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
