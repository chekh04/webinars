"use client";

import { useMemo, useState } from "react";
import type { WebinarEntity, WebinarProduct, WebinarAudience } from "@/lib/strapi/types";
import type { Locale } from "@/lib/locale";
import { WebinarCard } from "@/components/WebinarCard";
import { WebinarFilters } from "@/components/WebinarFilters";
import "./WebinarBoard.scss";

type CardLabels = {
  register: string;
  watchReplay: string;
  live: string;
  statusUpcoming: string;
  statusPast: string;
};

type Labels = {
  upcoming: string;
  past: string;
  noUpcoming: string;
  noPast: string;
  filterByProduct: string;
  filterByAudience: string;
  filterAll: string;
  card: CardLabels;
};

type Props = {
  webinars: WebinarEntity[];
  locale: Locale;
  labels: Labels;
};

const PRODUCT_ORDER: WebinarProduct[] = ["marketplace", "logistics", "sourcing", "data-insights"];
const AUDIENCE_ORDER: WebinarAudience[] = ["buyers", "suppliers", "logistics-providers", "all"];

function isPast(w: WebinarEntity, now: number): boolean {
  const start = new Date(w.startDateTime).getTime();
  const end = w.endDateTime ? new Date(w.endDateTime).getTime() : start + 2 * 60 * 60 * 1000;
  return end < now;
}

export function WebinarBoard({ webinars, locale, labels }: Props) {
  const [selectedProduct, setSelectedProduct] = useState<WebinarProduct | null>(null);
  const [selectedAudience, setSelectedAudience] = useState<WebinarAudience | null>(null);

  const productOptions = useMemo(
    () => PRODUCT_ORDER.filter((p) => webinars.some((w) => w.product === p)),
    [webinars],
  );
  const audienceOptions = useMemo(
    () => AUDIENCE_ORDER.filter((a) => webinars.some((w) => w.audience === a)),
    [webinars],
  );

  const { upcoming, past } = useMemo(() => {
    const now = Date.now();
    const filtered = webinars.filter(
      (w) =>
        (selectedProduct === null || w.product === selectedProduct) &&
        (selectedAudience === null || w.audience === selectedAudience),
    );
    const up = filtered.filter((w) => !isPast(w, now)).slice().reverse();
    const pa = filtered.filter((w) => isPast(w, now));
    return { upcoming: up, past: pa };
  }, [webinars, selectedProduct, selectedAudience]);

  return (
    <div className="webinar-board">
      <WebinarFilters
        products={productOptions}
        audiences={audienceOptions}
        selectedProduct={selectedProduct}
        selectedAudience={selectedAudience}
        onProductChange={setSelectedProduct}
        onAudienceChange={setSelectedAudience}
        labels={{
          byProduct: labels.filterByProduct,
          byAudience: labels.filterByAudience,
          all: labels.filterAll,
        }}
      />

      <section className="webinar-board__section">
        <h2 className="webinar-board__section-title">{labels.upcoming}</h2>
        {upcoming.length > 0 ? (
          <div className="webinar-board__featured">
            {upcoming.map((w) => (
              <WebinarCard key={w.documentId} webinar={w} locale={locale} labels={labels.card} featured />
            ))}
          </div>
        ) : (
          <p className="webinar-board__empty">{labels.noUpcoming}</p>
        )}
      </section>

      <section className="webinar-board__section">
        <h2 className="webinar-board__section-title">{labels.past}</h2>
        {past.length > 0 ? (
          <div className="webinar-board__grid">
            {past.map((w) => (
              <WebinarCard key={w.documentId} webinar={w} locale={locale} labels={labels.card} />
            ))}
          </div>
        ) : (
          <p className="webinar-board__empty">{labels.noPast}</p>
        )}
      </section>
    </div>
  );
}
