"use client";

import type { WebinarProduct, WebinarAudience } from "@/lib/strapi/types";
import "./WebinarFilters.scss";

const PRODUCT_LABELS: Record<WebinarProduct, string> = {
  marketplace: "Marketplace",
  logistics: "Logistics",
  sourcing: "Sourcing",
  "data-insights": "Data & Insights",
};

const AUDIENCE_LABELS: Record<WebinarAudience, string> = {
  buyers: "Buyers",
  suppliers: "Suppliers",
  "logistics-providers": "Logistics Providers",
  all: "All industries",
};

type Labels = {
  byProduct: string;
  byAudience: string;
  all: string;
};

type Props = {
  products: WebinarProduct[];
  audiences: WebinarAudience[];
  selectedProduct: WebinarProduct | null;
  selectedAudience: WebinarAudience | null;
  onProductChange: (value: WebinarProduct | null) => void;
  onAudienceChange: (value: WebinarAudience | null) => void;
  labels: Labels;
};

export function WebinarFilters({
  products,
  audiences,
  selectedProduct,
  selectedAudience,
  onProductChange,
  onAudienceChange,
  labels,
}: Props) {
  return (
    <div className="webinar-filters">
      {products.length > 0 && (
        <div className="webinar-filters__group">
          <span className="webinar-filters__label">{labels.byProduct}</span>
          <div className="webinar-filters__chips">
            <button
              type="button"
              className={`webinar-filters__chip${selectedProduct === null ? " webinar-filters__chip--active" : ""}`}
              onClick={() => onProductChange(null)}
            >
              {labels.all}
            </button>
            {products.map((p) => (
              <button
                key={p}
                type="button"
                className={`webinar-filters__chip${selectedProduct === p ? " webinar-filters__chip--active" : ""}`}
                onClick={() => onProductChange(p)}
              >
                {PRODUCT_LABELS[p]}
              </button>
            ))}
          </div>
        </div>
      )}

      {audiences.length > 0 && (
        <div className="webinar-filters__group">
          <span className="webinar-filters__label">{labels.byAudience}</span>
          <div className="webinar-filters__chips">
            <button
              type="button"
              className={`webinar-filters__chip${selectedAudience === null ? " webinar-filters__chip--active" : ""}`}
              onClick={() => onAudienceChange(null)}
            >
              {labels.all}
            </button>
            {audiences.map((a) => (
              <button
                key={a}
                type="button"
                className={`webinar-filters__chip${selectedAudience === a ? " webinar-filters__chip--active" : ""}`}
                onClick={() => onAudienceChange(a)}
              >
                {AUDIENCE_LABELS[a]}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
