"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FC, SVGProps } from "react";
import GlobeIcon from "@/assets/icons/globe.svg";
import CheckIcon from "@/assets/icons/check.svg";
import GBFlag from "@/assets/icons/flags/GB.svg";
import ESFlag from "@/assets/icons/flags/ES.svg";
import PTFlag from "@/assets/icons/flags/PT.svg";
import CNFlag from "@/assets/icons/flags/CN.svg";
import TRFlag from "@/assets/icons/flags/TR.svg";

type Lang = {
  locale: string;
  Flag: FC<SVGProps<SVGSVGElement>>;
  name: string;
};

const LANGUAGES: Lang[] = [
  { locale: "en", Flag: GBFlag, name: "English" },
  { locale: "es", Flag: ESFlag, name: "Español" },
  { locale: "pt", Flag: PTFlag, name: "Português" },
  { locale: "cn", Flag: CNFlag, name: "中文" },
  { locale: "tr", Flag: TRFlag, name: "Türkçe" },
];

type Props = {
  currentLocale: string;
  onOpenChange: (open: boolean) => void;
};

function getNewHost(env: string | null, locale: string): string {
  if (env) {
    if (locale === "en") return `${env}.globy.com`;
    if (locale === "cn") return `${env}-cn.globy.com`;
    return `${env}-${locale}.globy.com`;
  }
  if (locale === "en") return "globy.com";
  if (locale === "cn") return "cn.globy.com";
  return `${locale}.globy.com`;
}

export function HeaderLanguageSwitcher({ currentLocale, onOpenChange }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const toggle = useCallback(
    (next: boolean) => {
      setIsOpen(next);
      onOpenChange(next);
    },
    [onOpenChange]
  );

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        toggle(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [toggle]);

  const getRedirectUrl = (targetLocale: string): string => {
    const isLocalhost = window.location.hostname === "localhost";
    if (isLocalhost) {
      const url = new URL(window.location.href);
      url.searchParams.set("locale", targetLocale);
      return url.toString();
    }
    const host = window.location.hostname;
    const parts = host.split(".");
    const subdomain = parts.length > 2 ? parts[0] : null;
    const env = subdomain?.includes("stage") ? "stage" : subdomain?.includes("dev") ? "dev" : null;
    const newHost = getNewHost(env, targetLocale);
    const { protocol, pathname, search } = window.location;
    return `${protocol}//${newHost}${pathname}${search}`;
  };

  const handleSelect = (locale: string) => {
    toggle(false);
    if (locale !== currentLocale) {
      window.location.href = getRedirectUrl(locale);
    }
  };

  return (
    <div className="header-language-switcher" ref={ref}>
      <button
        type="button"
        className={`header-language-switcher__button${isOpen ? " active" : ""}`}
        onClick={() => toggle(!isOpen)}
        aria-expanded={isOpen}
        aria-label="Select language"
      >
        <GlobeIcon className="header-language-switcher__icon" aria-hidden />
        {currentLocale.toUpperCase()}
      </button>

      {isOpen && (
        <div className="header-language-switcher__list">
          {LANGUAGES.map(({ locale, Flag, name }) => (
            <button
              key={locale}
              type="button"
              className="header-language-switcher__item"
              onClick={() => handleSelect(locale)}
            >
              <Flag className="header-language-item__flag" aria-hidden />
              <span className="header-language-item__text">{name}</span>
              {locale === currentLocale && (
                <CheckIcon className="header-language-item__check" aria-hidden />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
