"use client";

import { useState } from "react";
import ChevronDown from "@/assets/icons/chevron-down.svg";

type FooterNavLink = {
  label: string;
  href: string;
  external?: boolean;
  targetBlank?: boolean;
};

type FooterNavItem = {
  title: string;
  links: FooterNavLink[];
};

type Props = {
  items: FooterNavItem[];
};

export function FooterMobileNav({ items }: Props) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="footer__mobile-links">
      {items.map((nav, index) => (
        <div key={nav.title}>
          <button
            className="footer__mobile-nav"
            onClick={() => setOpenIndex(openIndex === index ? null : index)}
            aria-expanded={openIndex === index}
          >
            <span className="footer__mobile-nav-text">{nav.title}</span>
            <ChevronDown
              className="footer__mobile-nav-icon"
              style={{ transform: openIndex === index ? "rotate(180deg)" : "rotate(0deg)" }}
              aria-hidden
            />
          </button>
          {openIndex === index && (
            <div className="footer__mobile-nav-dropdown">
              {nav.links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="footer__mobile-link"
                  target={link.targetBlank ? "_blank" : undefined}
                  rel={link.external ? "noopener noreferrer" : undefined}
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
