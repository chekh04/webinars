import Image from "next/image";
import Link from "next/link";
import type { WebinarEntity, WebinarProduct } from "@/lib/strapi/types";
import type { Locale } from "@/lib/locale";
import { absoluteMediaUrl, pickMediaUrl } from "@/lib/strapi/media";
import { WEBINAR_ROUTES } from "@/lib/routes";
import { StrapiBlocks } from "@/components/StrapiBlocks";
import ArrowNarrowLeft from "@/assets/icons/arrow-narrow-left.svg";
import ArrowUpRight from "@/assets/icons/arrow-up-right.svg";
import DownloadIcon from "@/assets/icons/download.svg";
import "./WebinarDetail.scss";

const PRODUCT_LABELS: Record<WebinarProduct, string> = {
  marketplace: "Marketplace",
  logistics: "Logistics",
  sourcing: "Sourcing",
  "data-insights": "Data & Insights",
};

type Status = "upcoming" | "live" | "past";

type Labels = {
  backToWebinars: string;
  speakerLabel: string;
  aboutLabel: string;
  register: string;
  live: string;
  statusUpcoming: string;
  statusPast: string;
  downloadSlides: string;
};

type Props = {
  webinar: WebinarEntity;
  locale: Locale;
  labels: Labels;
};

function resolveStatus(w: WebinarEntity): Status {
  const now = Date.now();
  const start = new Date(w.startDateTime).getTime();
  const end = w.endDateTime
    ? new Date(w.endDateTime).getTime()
    : start + 2 * 60 * 60 * 1000; // assume 2h if no explicit end
  if (now < start) return "upcoming";
  if (now <= end) return "live";
  return "past";
}

function formatShortDate(iso: string, locale: Locale): string {
  const intlLocale = locale === "cn" ? "zh" : locale;
  return new Intl.DateTimeFormat(intlLocale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(iso));
}

function toEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtube.com" || host === "m.youtube.com") {
      if (u.pathname.startsWith("/embed/")) return url;
      const id = u.searchParams.get("v");
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (host === "youtu.be") {
      const id = u.pathname.slice(1);
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (host === "vimeo.com") {
      const id = u.pathname.split("/").filter(Boolean)[0];
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
    if (host === "player.vimeo.com") return url;
    return url; // unknown provider — trust the given embeddable URL
  } catch {
    return null;
  }
}

export function WebinarDetail({ webinar: w, locale, labels }: Props) {
  const status = resolveStatus(w);
  const imgPath = pickMediaUrl(w.coverImage);
  const imgSrc = imgPath ? absoluteMediaUrl(imgPath) : null;
  const productLabel = w.product ? PRODUCT_LABELS[w.product] : null;

  const statusLabel =
    status === "live" ? labels.live : status === "upcoming" ? labels.statusUpcoming : labels.statusPast;

  // A video link always wins over the cover image — if an editor set it, show it.
  const embedUrl = w.videoUrl ? toEmbedUrl(w.videoUrl) : null;
  const showRegister = status === "upcoming" && !embedUrl && Boolean(w.registrationUrl);

  const slidesPath = pickMediaUrl(w.slides);
  const slidesUrl = slidesPath ? absoluteMediaUrl(slidesPath) : null;

  const speakerLine = w.speakerName
    ? [w.speakerName, w.speakerTitle, w.speakerCompany].filter(Boolean).join(", ")
    : null;

  const hasBody = Array.isArray(w.description) && w.description.length > 0;

  return (
    <article className="webinar-detail">
      <Link href={WEBINAR_ROUTES.LISTING} className="webinar-detail__back">
        <ArrowNarrowLeft className="webinar-detail__back-icon" aria-hidden />
        {labels.backToWebinars}
      </Link>

      <header className="webinar-detail__header">
        <div className="webinar-detail__meta">
          <span className={`webinar-detail__status webinar-detail__status--${status}`}>
            {statusLabel}
          </span>
          {productLabel && <span className="webinar-detail__product">{productLabel}</span>}
        </div>

        <h1 className="webinar-detail__title">{w.title}</h1>

        {speakerLine && (
          <p className="webinar-detail__speakers">
            <span className="webinar-detail__speakers-label">{labels.speakerLabel}: </span>
            {speakerLine}
          </p>
        )}

        {w.excerpt && <p className="webinar-detail__lead">{w.excerpt}</p>}
      </header>

      {embedUrl ? (
        <div className="webinar-detail__video">
          <iframe
            src={embedUrl}
            title={w.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        </div>
      ) : imgSrc ? (
        <div className="webinar-detail__cover">
          <Image
            src={imgSrc}
            alt={w.title}
            fill
            sizes="(max-width: 900px) 100vw, 900px"
            style={{ objectFit: "cover" }}
            priority
          />
        </div>
      ) : null}

      <div className="webinar-detail__subbar">
        <span className="webinar-detail__date">{formatShortDate(w.startDateTime, locale)}</span>
        {slidesUrl && (
          <a
            href={slidesUrl}
            className="webinar-detail__slides"
            download
            target="_blank"
            rel="noopener noreferrer"
          >
            <DownloadIcon className="webinar-detail__slides-icon" aria-hidden />
            {labels.downloadSlides}
          </a>
        )}
      </div>

      {showRegister && w.registrationUrl && (
        <a
          href={w.registrationUrl}
          className="webinar-detail__register"
          target="_blank"
          rel="noopener noreferrer"
        >
          {labels.register}
          <ArrowUpRight className="webinar-detail__register-icon" aria-hidden />
        </a>
      )}

      {hasBody && (
        <div className="webinar-detail__body">
          <h2 className="webinar-detail__section-title">{labels.aboutLabel}</h2>
          <StrapiBlocks content={w.description} />
        </div>
      )}
    </article>
  );
}
