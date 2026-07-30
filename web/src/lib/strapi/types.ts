import type { StrapiBlocksJson } from "@/lib/strapi/render-blocks";

export type StrapiSingle<T> = {
  data: T | null;
  meta?: Record<string, unknown>;
};

export type StrapiCollection<T> = {
  data: T[];
  meta?: {
    pagination?: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
};

export type StrapiMedia = {
  id: number;
  documentId: string;
  url: string;
  alternativeText?: string | null;
  width?: number;
  height?: number;
  formats?: Record<string, { url: string }>;
};

export type WebinarProduct = "marketplace" | "logistics" | "sourcing" | "data-insights";
export type WebinarAudience = "buyers" | "suppliers" | "logistics-providers" | "all";

export type WebinarAttributes = {
  title: string;
  slug: string;
  excerpt?: string | null;
  description?: StrapiBlocksJson;
  coverImage?: StrapiMedia | null;
  slides?: StrapiMedia | null;
  startDateTime: string;
  endDateTime?: string | null;
  product?: WebinarProduct | null;
  audience?: WebinarAudience | null;
  videoUrl?: string | null;
  registrationUrl?: string | null;
  speakerName?: string | null;
  speakerTitle?: string | null;
  speakerCompany?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
};

export type WebinarEntity = {
  id: number;
  documentId: string;
} & WebinarAttributes;
