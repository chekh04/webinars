"use client";

import { useEffect, useRef, useState } from "react";
import AllCategoriesIcon from "@/assets/icons/categories-tree/all-categories.svg";
import ChevronRightIcon from "@/assets/icons/categories-tree/chevron-right.svg";
import ArrowRightIcon from "@/assets/icons/categories-tree/arrow-right.svg";
import { fetchCategoriesTree } from "@/lib/categories";
import type { Category } from "@/lib/categories";
import { SECTOR_ICONS } from "./sectorIcons";

type Props = {
  allCategoriesLabel: string;
  locale: string;
  // Called with the full path of categories from root to the selected leaf.
  onSelect: (path: Category[]) => void;
};

const SKELETON_ITEMS = Array.from({ length: 8 }, (_, i) => i);

export function SectorsTreeStepper({ allCategoriesLabel, locale, onSelect }: Props) {
  const [stepCategories, setStepCategories] = useState<Category[][]>([]);
  const [selectedPath, setSelectedPath] = useState<Category[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const stepsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetchCategoriesTree(locale)
      .then((data) => {
        if (!active) return;
        setStepCategories([data.categories]);
        setCurrentStepIndex(0);
        setSelectedPath([]);
        setIsLoading(false);
      })
      .catch(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [locale]);

  const scrollToTop = () => {
    stepsRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const drillInto = (category: Category, stepIndex: number) => {
    const nextPath = [...selectedPath.slice(0, stepIndex), category];
    const nextSteps = [
      ...stepCategories.slice(0, stepIndex + 1),
      category.children,
    ];
    setSelectedPath(nextPath);
    setStepCategories(nextSteps);
    setCurrentStepIndex(nextSteps.length - 1);
    scrollToTop();
  };

  const selectCategory = (category: Category, stepIndex: number) => {
    if (category.children && category.children.length > 0) {
      drillInto(category, stepIndex);
    } else {
      onSelect([...selectedPath, category]);
    }
  };

  const goToStep = (stepIndex: number) => {
    if (stepIndex < 0 || stepIndex >= stepCategories.length) return;
    setSelectedPath(selectedPath.slice(0, stepIndex));
    setStepCategories(stepCategories.slice(0, stepIndex + 1));
    setCurrentStepIndex(stepIndex);
  };

  return (
    <div className="sectors-tree-stepper">
      {selectedPath.length > 0 && (
        <div className="sectors-tree-stepper__breadcrumb-container">
          <div className="sectors-tree-stepper__breadcrumb">
            <span
              className={`sectors-tree-stepper__breadcrumb-item${currentStepIndex ? " sectors-tree-stepper__breadcrumb-item--clickable" : ""}`}
              onClick={() => goToStep(0)}
            >
              <AllCategoriesIcon className="sectors-tree-stepper__breadcrumb-home" aria-hidden />
              {allCategoriesLabel}
            </span>

            <ChevronRightIcon className="sectors-tree-stepper__breadcrumb-separator" aria-hidden />

            {selectedPath.map((category, i) => (
              <span key={category._id} className="sectors-tree-stepper__breadcrumb-segment">
                <span
                  className={`sectors-tree-stepper__breadcrumb-item${i + 1 < currentStepIndex ? " sectors-tree-stepper__breadcrumb-item--clickable" : ""}`}
                  onClick={() => (i + 1 < currentStepIndex ? goToStep(i + 1) : undefined)}
                >
                  {category.name}
                </span>
                {i + 1 < selectedPath.length && (
                  <ChevronRightIcon className="sectors-tree-stepper__breadcrumb-separator" aria-hidden />
                )}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="sectors-tree-stepper__steps" ref={stepsRef}>
        {isLoading ? (
          <div className="sectors-tree-stepper__list sectors-tree-stepper__list--skeleton">
            {SKELETON_ITEMS.map((item) => (
              <div key={item} className="category-card category-card--skeleton">
                <div className="category-card__image-container category-card__skeleton-icon" />
                <div className="category-card__info">
                  <span className="category-card__skeleton-text" />
                </div>
                <div className="category-card__indicator category-card__skeleton-indicator" />
              </div>
            ))}
          </div>
        ) : (
          <div
            className="sectors-tree-stepper__wrapper"
            style={{ transform: `translateX(-${currentStepIndex * 100}%)` }}
          >
            {stepCategories.map((categories, stepIndex) => (
              <div
                key={stepIndex}
                className={`sectors-tree-stepper__step${stepIndex === currentStepIndex ? " sectors-tree-stepper__step--active" : ""}`}
              >
                <div className="sectors-tree-stepper__list">
                  {categories.map((category) => {
                    const hasChildren = category.children && category.children.length > 0;
                    const SectorIcon = stepIndex === 0 ? SECTOR_ICONS[category.path] : undefined;
                    return (
                      <div
                        key={category._id}
                        className="category-card"
                        onClick={() => selectCategory(category, stepIndex)}
                      >
                        {stepIndex === 0 && (
                          <div className="category-card__image-container">
                            {SectorIcon && <SectorIcon className="category-card__image" aria-hidden />}
                          </div>
                        )}

                        <div className="category-card__info">
                          <span className="category-card__name">{category.name}</span>
                        </div>

                        {hasChildren && (
                          <>
                            <div
                              className="category-card__indicator category-card__indicator--chevron"
                              onClick={(e) => {
                                e.stopPropagation();
                                drillInto(category, stepIndex);
                              }}
                            >
                              <ChevronRightIcon className="category-card__indicator-icon" aria-hidden />
                            </div>
                            <div
                              className="category-card__indicator category-card__indicator--arrow"
                              onClick={(e) => {
                                e.stopPropagation();
                                drillInto(category, stepIndex);
                              }}
                            >
                              <ArrowRightIcon className="category-card__indicator-icon" aria-hidden />
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
