"use client";

import ChevronLeftIcon from "@/assets/icons/chevron-left.svg";
import ChevronRightIcon from "@/assets/icons/chevron-right.svg";
import "./Pagination.scss";

const BOUNDARY = 3;

function getPageItems(current: number, total: number): (number | "...")[] {
  const left = new Set<number>();
  for (let i = 1; i <= Math.min(BOUNDARY, total); i++) left.add(i);

  const right = new Set<number>();
  for (let i = Math.max(total - BOUNDARY + 1, 1); i <= total; i++) right.add(i);

  left.add(current);

  const pages = [...new Set([...left, ...right])].sort((a, b) => a - b);

  const result: (number | "...")[] = [];
  for (let i = 0; i < pages.length; i++) {
    result.push(pages[i]);
    if (i < pages.length - 1) {
      const gap = pages[i + 1] - pages[i];
      if (gap === 2) {
        result.push(pages[i] + 1);
      } else if (gap > 2) {
        result.push("...");
      }
    }
  }
  return result;
}

type Props = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

export function Pagination({ page, totalPages, onPageChange }: Props) {
  const items = getPageItems(page, totalPages);

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        className="pagination__btn"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        <ChevronLeftIcon className="pagination__chevron" aria-hidden />
      </button>

      {items.map((item, i) =>
        item === "..." ? (
          <span key={`ellipsis-${i}`} className="pagination__ellipsis" aria-hidden>
            ...
          </span>
        ) : (
          <button
            key={item}
            type="button"
            className={`pagination__btn${item === page ? " pagination__btn--active" : ""}`}
            onClick={() => onPageChange(item)}
            aria-label={`Page ${item}`}
            aria-current={item === page ? "page" : undefined}
          >
            {item}
          </button>
        )
      )}

      <button
        type="button"
        className="pagination__btn"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
      >
        <ChevronRightIcon className="pagination__chevron" aria-hidden />
      </button>
    </nav>
  );
}
