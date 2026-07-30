"use client";

import { useEffect, useState } from "react";
import GlobyLogo from "@/assets/icons/logo-blue-v2.svg";
import ChevronRightIcon from "@/assets/icons/chevron-right.svg";
import ArrowNarrowLeftIcon from "@/assets/icons/arrow-narrow-left.svg";
import { HeaderLanguageSwitcher } from "./HeaderLanguageSwitcher";
import { AllCategoriesDropdown } from "./AllCategoriesDropdown";
import { ICONS } from "./HeaderNavDropdown";
import type { NavMenuItem } from "./HeaderClient";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  signInUrl: string;
  isAuthenticated: boolean;
  navMenuItems: NavMenuItem[];
  signInLabel: string;
  backToMenuLabel: string;
  allCategoriesLabel: string;
  currentLocale: string;
  parentSiteUrl: string;
};

export function HeaderNavMobile({
  isOpen,
  onClose,
  signInUrl,
  isAuthenticated,
  navMenuItems,
  signInLabel,
  backToMenuLabel,
  allCategoriesLabel,
  currentLocale,
  parentSiteUrl,
}: Props) {
  const [activeItem, setActiveItem] = useState<NavMenuItem | null>(null);
  const [animDir, setAnimDir] = useState<"forward" | "back">("forward");

  useEffect(() => {
    if (!isOpen) {
      setActiveItem(null);
      setAnimDir("forward");
    }
  }, [isOpen]);

  const goToSubmenu = (item: NavMenuItem) => {
    setAnimDir("forward");
    setActiveItem(item);
  };

  const goBack = () => {
    setAnimDir("back");
    setActiveItem(null);
  };

  return (
    <div className={`mobile-nav${isOpen ? " mobile-nav--open" : ""}`}>
      <div className="mobile-nav__panel">
        <div className="mobile-nav__header">
          <a href={parentSiteUrl} className="mobile-nav__logo-link">
            <GlobyLogo className="mobile-nav__logo" aria-label="Globy" />
          </a>
          <button className="mobile-nav__close" onClick={onClose} aria-label="Close menu">
            <span className="mobile-nav__close-bar" />
            <span className="mobile-nav__close-bar" />
          </button>
        </div>

        <div className="mobile-nav__divider" />

        {activeItem === null ? (
          <div key="main" className={`mobile-nav__content mobile-nav__content--${animDir}`}>
            {/* nav list in its own scroll container so actions stay outside overflow clip */}
            <div className="mobile-nav__scroll">
              <ul className="mobile-nav__list">
                <li className="mobile-nav__list-item">
                  <AllCategoriesDropdown
                    label={allCategoriesLabel}
                    b2bMarketUrl={parentSiteUrl}
                    locale={currentLocale}
                    variant="mobile"
                  />
                </li>
                {navMenuItems.map((item) => (
                  <li key={item.label} className="mobile-nav__list-item">
                    {item.subMenu ? (
                      <button className="mobile-nav__item" onClick={() => goToSubmenu(item)}>
                        <span>{item.label}</span>
                        <ChevronRightIcon className="mobile-nav__chevron" aria-hidden />
                      </button>
                    ) : (
                      <a
                        href={item.href}
                        className="mobile-nav__item"
                        onClick={onClose}
                        {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      >
                        {item.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mobile-nav__divider" />

            <div className="mobile-nav__actions">
              <div className="mobile-nav__lang-wrap">
                <HeaderLanguageSwitcher currentLocale={currentLocale} onOpenChange={() => {}} />
              </div>
              {!isAuthenticated && (
                <a href={signInUrl} className="mobile-nav__sign-in">
                  {signInLabel}
                </a>
              )}
            </div>
          </div>
        ) : (
          <div key={activeItem.label} className="mobile-nav__content mobile-nav__content--forward">
            <div className="mobile-nav__scroll">
              <button className="mobile-nav__back" onClick={goBack}>
                <ArrowNarrowLeftIcon className="mobile-nav__back-icon" aria-hidden />
                {backToMenuLabel}
              </button>

              <div className="mobile-nav__sub-list">
                {activeItem.subMenu?.map((section, i) => (
                  <div key={i} className="mobile-nav__section">
                    {section.sectionTitle && (
                      <div className="mobile-nav__section-title">{section.sectionTitle}</div>
                    )}
                    {section.items.map((subItem) => {
                      const IconComp = ICONS[subItem.iconName];
                      return (
                        <a
                          key={subItem.href}
                          href={subItem.href}
                          className={`mobile-nav__sub-item${subItem.theme ? ` mobile-nav__sub-item--${subItem.theme}` : ""}`}
                          onClick={onClose}
                          {...(subItem.targetBlank || subItem.noOpener
                            ? {
                                target: subItem.targetBlank ? "_blank" : undefined,
                                rel: subItem.noOpener ? "noopener noreferrer" : undefined,
                              }
                            : {})}
                        >
                          <div className="mobile-nav__sub-icon-wrap">
                            {IconComp && <IconComp aria-hidden />}
                          </div>
                          <div className="mobile-nav__sub-content">
                            <div className="mobile-nav__sub-title">{subItem.title}</div>
                            <div className="mobile-nav__sub-desc">{subItem.description}</div>
                          </div>
                        </a>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
