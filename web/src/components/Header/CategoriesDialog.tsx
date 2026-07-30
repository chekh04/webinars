"use client";

import { useEffect } from "react";
import { SectorsTreeStepper } from "./SectorsTreeStepper";
import type { Category } from "@/lib/categories";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  allCategoriesLabel: string;
  b2bMarketUrl: string;
  locale: string;
};

export function CategoriesDialog({ isOpen, onClose, allCategoriesLabel, b2bMarketUrl, locale }: Props) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSelect = (path: Category[]) => {
    onClose();
    const segments = path.map((c) => c.path).join("/");
    window.location.href = `${b2bMarketUrl}/b2bmarket/listing/${segments}`;
  };

  return (
    <div className="categories-dialog-backdrop" onClick={onClose}>
      <div className="categories-dialog-panel" onClick={(e) => e.stopPropagation()}>
        <button className="categories-dialog__close" onClick={onClose} aria-label="Close">
          <span className="categories-dialog__close-bar" />
          <span className="categories-dialog__close-bar" />
        </button>
        <SectorsTreeStepper allCategoriesLabel={allCategoriesLabel} locale={locale} onSelect={handleSelect} />
      </div>
    </div>
  );
}
