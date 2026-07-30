"use client";

import { useState } from "react";
import AllCategoriesTriggerIcon from "@/assets/icons/all-categories-icon.svg";
import { CategoriesDialog } from "./CategoriesDialog";
import "./AllCategories.scss";

type Props = {
  label: string;
  b2bMarketUrl: string;
  locale: string;
  variant?: "desktop" | "mobile";
};

export function AllCategoriesDropdown({ label, b2bMarketUrl, locale, variant = "desktop" }: Props) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={`all-categories-trigger all-categories-trigger--${variant}${isOpen ? " all-categories-trigger--open" : ""}`}
        onClick={() => setIsOpen(true)}
        aria-expanded={isOpen}
      >
        <AllCategoriesTriggerIcon className="all-categories-trigger__icon" aria-hidden />
        {label}
      </button>

      <CategoriesDialog
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        allCategoriesLabel={label}
        b2bMarketUrl={b2bMarketUrl}
        locale={locale}
      />
    </>
  );
}
