import type { MetadataRoute } from "next";
import { getAllWebinars } from "@/lib/strapi/client";
import { WEBINAR_ROUTES } from "@/lib/routes";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}${WEBINAR_ROUTES.LISTING}`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
  ];

  try {
    const webinars = await getAllWebinars();
    const webinarRoutes = webinars.map((w) => ({
      url: `${siteUrl}${WEBINAR_ROUTES.detail(w.slug)}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));
    return [...staticRoutes, ...webinarRoutes];
  } catch {
    return staticRoutes;
  }
}
