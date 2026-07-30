import Image from "next/image";
import Link from "next/link";
import type { WebinarEntity, WebinarProduct } from "@/lib/strapi/types";
import type { Locale } from "@/lib/locale";
import { absoluteMediaUrl, pickMediaUrl } from "@/lib/strapi/media";
import { WEBINAR_ROUTES } from "@/lib/routes";
import CalendarIcon from "@/assets/icons/nav/calendar.svg";
import ArrowUpRight from "@/assets/icons/arrow-up-right.svg";
import "./WebinarCard.scss";

const PRODUCT_LABELS: Record<WebinarProduct, string> = {
  marketplace: "Marketplace",
  logistics: "Logistics",
  sourcing: "Sourcing",
  "data-insights": "Data & Insights",
};

type Status = "upcoming" | "live" | "past";

type Labels = {
  register: string;
  watchReplay: string;
  live: string;
  statusUpcoming: string;
  statusPast: string;
};

type Props = {
  webinar: WebinarEntity;
  locale: Locale;
  labels: Labels;
  featured?: boolean;
};

function resolveStatus(w: WebinarEntity): Status {
  const now = Date.now();
  const start = new Date(w.startDateTime).getTime();
  const end = w.endDateTime
    ? new Date(w.endDateTime).getTime()
    : start + 2 * 60 * 60 * 1000;
  if (now < start) return "upcoming";
  if (now <= end) return "live";
  return "past";
}

function formatDate(iso: string, locale: Locale): string {
  const intlLocale = locale === "cn" ? "zh" : locale;
  return new Intl.DateTimeFormat(intlLocale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(iso));
}

export function WebinarCard({ webinar: w, locale, labels, featured = false }: Props) {
  const status = resolveStatus(w);
  const imgPath = pickMediaUrl(w.coverImage);
  const imgSrc = imgPath ? absoluteMediaUrl(imgPath) : null;
  const productLabel = w.product ? PRODUCT_LABELS[w.product] : null;

  const statusLabel =
    status === "live" ? labels.live : status === "upcoming" ? labels.statusUpcoming : labels.statusPast;
  const cta = status === "upcoming" ? labels.register : labels.watchReplay;

  return (
    <Link
      href={WEBINAR_ROUTES.detail(w.slug)}
      className={`webinar-card${featured ? " webinar-card--featured" : ""}`}
    >
      <div className="webinar-card__media">
        {imgSrc ? (
          <Image
            src={imgSrc}
            alt={w.title}
            fill
            sizes={featured ? "(max-width: 767px) 100vw, 45vw" : "(max-width: 767px) 100vw, 33vw"}
            style={{ objectFit: "cover" }}
          />
        ) : (
          <div className="webinar-card__media-placeholder" />
        )}
        <span className={`webinar-card__status webinar-card__status--${status}`}>
          {statusLabel}
        </span>
      </div>

      <div className="webinar-card__body">
        {productLabel && <span className="webinar-card__product">{productLabel}</span>}

        <div className="webinar-card__date">
          <CalendarIcon className="webinar-card__date-icon" aria-hidden />
          <span>{formatDate(w.startDateTime, locale)}</span>
        </div>

        <h3 className="webinar-card__title">{w.title}</h3>

        {w.excerpt && <p className="webinar-card__excerpt">{w.excerpt}</p>}

        {w.speakerName && (
          <p className="webinar-card__speaker">
            {w.speakerName}
            {w.speakerTitle ? `, ${w.speakerTitle}` : ""}
            {w.speakerCompany ? ` · ${w.speakerCompany}` : ""}
          </p>
        )}

        <span className="webinar-card__cta">
          {cta}
          <ArrowUpRight className="webinar-card__cta-icon" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
