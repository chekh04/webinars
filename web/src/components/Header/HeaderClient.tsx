"use client";

import { useEffect, useState } from "react";
import GlobyLogo from "@/assets/icons/logo-blue-v2.svg";
import { HeaderNavBurger } from "./HeaderNavBurger";
import { HeaderNavMobile } from "./HeaderNavMobile";
import { HeaderProfile } from "./HeaderProfile";
import { HeaderLanguageSwitcher } from "./HeaderLanguageSwitcher";
import { AllCategoriesDropdown } from "./AllCategoriesDropdown";
import { HeaderNavDropdown } from "./HeaderNavDropdown";
import type { SubNavSection } from "./HeaderNavDropdown";
import "./Header.scss";

export type { SubNavSection };
export type { SubNavItem } from "./HeaderNavDropdown";

export type NavMenuItem = {
  label: string;
  subMenu?: SubNavSection[];
  banner?: { label: string; href: string };
  twoColumns?: boolean;
  href?: string;
  external?: boolean;
};

export type HeaderLabels = {
  signIn: string;
  logOut: string;
  settings: string;
  workspace: string;
  buyerSpace: string;
  sellerSpace: string;
  backToMenu: string;
  allCategories: string;
};

type Props = {
  signInUrl: string;
  parentSiteUrl: string;
  apiUrl: string;
  currentLocale: string;
  labels: HeaderLabels;
  navMenuItems: NavMenuItem[];
};

export function HeaderClient({ signInUrl, parentSiteUrl, apiUrl, currentLocale, labels, navMenuItems }: Props) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 0);
    window.addEventListener("scroll", handleScroll, { passive: true });

    const checkAuth = () => {
      const cookies = Object.fromEntries(
        document.cookie.split(";").map((c) => {
          const idx = c.indexOf("=");
          return [c.slice(0, idx).trim(), c.slice(idx + 1).trim()];
        })
      );
      const hasToken = (cookies["token"]?.length ?? 0) > 0;
      const hasRole = cookies["cookieRole"] && cookies["cookieRole"] !== "unauthorized";
      setIsAuthenticated(hasToken || !!hasRole);
    };

    checkAuth();

    const handleVisibility = () => { if (!document.hidden) checkAuth(); };
    const handleFocus = () => checkAuth();
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  return (
    <>
    <div
      className={`header-overlay${(isDropdownOpen || isMenuOpen) ? " header-overlay--visible" : ""}`}
      onClick={() => { if (isMenuOpen) setIsMenuOpen(false); }}
    />
    <header className={`header${isScrolled ? " header--bordered" : ""}`}>
      <div className="header__container">
        <a href={parentSiteUrl} className="header__logo-link">
          <GlobyLogo className="header__logo" aria-label="Globy" />
        </a>

        <nav className="header__nav">
          <AllCategoriesDropdown label={labels.allCategories} b2bMarketUrl={parentSiteUrl} locale={currentLocale} />
          <ul className="nav-list">
            {navMenuItems.map((item) => {
              if (item.subMenu) {
                return (
                  <li
                    key={item.label}
                    className="nav-item"
                    onMouseEnter={() => setIsDropdownOpen(true)}
                    onMouseLeave={() => setIsDropdownOpen(false)}
                  >
                    <button className="nav-item__trigger header__nav-link">
                      {item.label}
                    </button>
                    <div
                      className={`nav-item__submenu${item.twoColumns ? " nav-item__submenu--wide" : ""}`}
                    >
                      <HeaderNavDropdown
                        sections={item.subMenu}
                        banner={item.banner}
                        twoColumns={item.twoColumns}
                      />
                    </div>
                  </li>
                );
              }
            })}
          </ul>
        </nav>

        <HeaderLanguageSwitcher
          currentLocale={currentLocale}
          onOpenChange={setIsDropdownOpen}
        />

        <div className="header__actions">
          {isAuthenticated === null ? null : isAuthenticated ? (
            <HeaderProfile
              parentSiteUrl={parentSiteUrl}
              apiUrl={apiUrl}
              labels={labels}
              onOpenChange={setIsDropdownOpen}
            />
          ) : (
            <a href={signInUrl} className="header__sign-in">
              {labels.signIn}
            </a>
          )}
        </div>

        <HeaderNavBurger
          isOpen={isMenuOpen}
          onToggle={() => setIsMenuOpen((v) => !v)}
        />
      </div>
    </header>
    <HeaderNavMobile
      isOpen={isMenuOpen}
      onClose={() => setIsMenuOpen(false)}
      signInUrl={signInUrl}
      isAuthenticated={isAuthenticated === true}
      navMenuItems={navMenuItems}
      signInLabel={labels.signIn}
      backToMenuLabel={labels.backToMenu}
      allCategoriesLabel={labels.allCategories}
      currentLocale={currentLocale}
      parentSiteUrl={parentSiteUrl}
    />
    </>
  );
}
