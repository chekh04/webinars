import type { FC, SVGProps } from "react";
import MarketplaceIcon from "@/assets/icons/nav/marketplace.svg";
import RfqIcon from "@/assets/icons/nav/rfq.svg";
import UnclaimedCargoIcon from "@/assets/icons/nav/unclaimed-cargo.svg";
import FreightCalculatorIcon from "@/assets/icons/nav/freight-calculator.svg";
import LoadCalculatorIcon from "@/assets/icons/nav/load-calculator.svg";
import ContainerCostsIcon from "@/assets/icons/nav/container-costs.svg";
import TrackingIcon from "@/assets/icons/nav/tracking.svg";
import AboutIcon from "@/assets/icons/nav/about.svg";
import ContactIcon from "@/assets/icons/nav/contact.svg";
import InsightsIcon from "@/assets/icons/nav/insights.svg";
import CalendarIcon from "@/assets/icons/nav/calendar.svg";
import ArrowUpRightIcon from "@/assets/icons/arrow-up-right.svg";

type IconComponent = FC<SVGProps<SVGSVGElement>>;

export const ICONS: Record<string, IconComponent> = {
  "marketplace": MarketplaceIcon,
  "rfq": RfqIcon,
  "unclaimed-cargo": UnclaimedCargoIcon,
  "freight-calculator": FreightCalculatorIcon,
  "load-calculator": LoadCalculatorIcon,
  "container-costs": ContainerCostsIcon,
  "tracking": TrackingIcon,
  "about": AboutIcon,
  "contact": ContactIcon,
  "insights": InsightsIcon,
  "calendar": CalendarIcon,
};

export type SubNavItem = {
  title: string;
  description: string;
  iconName: string;
  href: string;
  targetBlank?: boolean;
  noOpener?: boolean;
  theme?: "products" | "logistics";
};

export type SubNavSection = {
  sectionTitle?: string;
  items: SubNavItem[];
};

type Props = {
  sections: SubNavSection[];
  banner?: { label: string; href: string };
  twoColumns?: boolean;
};

export function HeaderNavDropdown({ sections, banner, twoColumns }: Props) {
  return (
    <div className={`nav-dropdown${twoColumns ? " nav-dropdown--wide" : ""}`}>
      {banner && (
        <a
          href={banner.href}
          className="nav-dropdown-banner"
        >
          {banner.label}
          <ArrowUpRightIcon className="nav-dropdown-banner__icon" />
        </a>
      )}
      {sections.map((section, sectionIndex) => (
        <div key={sectionIndex} className="nav-dropdown__section">
          {section.sectionTitle && (
            <div className="nav-dropdown__section-title">{section.sectionTitle}</div>
          )}
          {section.items.map((item) => {
            const IconComp = ICONS[item.iconName];
            const itemClass = [
              "nav-dropdown-item",
              item.theme === "products" ? "nav-dropdown-item--products" : "",
              item.theme === "logistics" ? "nav-dropdown-item--logistics" : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <a
                key={item.href}
                href={item.href}
                className={itemClass}
                {...(item.targetBlank || item.noOpener
                  ? {
                      target: item.targetBlank ? "_blank" : undefined,
                      rel: item.noOpener ? "noopener noreferrer" : undefined,
                    }
                  : {})}
              >
                <div className="nav-dropdown-item__icon-wrap">
                  {IconComp && <IconComp className="nav-dropdown-item__icon" />}
                </div>
                <div>
                  <div className="nav-dropdown-item__title">{item.title}</div>
                  <div className="nav-dropdown-item__description">{item.description}</div>
                </div>
              </a>
            );
          })}
        </div>
      ))}
    </div>
  );
}
