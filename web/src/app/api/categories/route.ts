import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import type { Category, GetCategoriesResponse } from "@/lib/categories";
import { translateCategoryName } from "@/lib/categories-i18n";
import { LOCALES, DEFAULT_LOCALE } from "@/lib/locale";
import type { Locale } from "@/lib/locale";

// Proxies the main backend category tree so the browser never calls
// api.globy.com directly (avoids CORS) and API_URL stays server-only.
// Category names are translated server-side per the `locale` query param,
// mirroring the main site's CATEGORY.* translation keys.
export async function GET(request: NextRequest) {
  const apiUrl = process.env.API_URL;
  if (!apiUrl) {
    return NextResponse.json({ error: "API_URL is not configured" }, { status: 500 });
  }

  const localeParam = request.nextUrl.searchParams.get("locale");
  const locale: Locale = LOCALES.includes(localeParam as Locale)
    ? (localeParam as Locale)
    : DEFAULT_LOCALE;

  const endpoint = `${apiUrl.replace(/\/$/, "")}/categories`;

  const res = await fetch(endpoint, {
    next: { revalidate: 3600, tags: ["categories"] },
  });

  if (!res.ok) {
    return NextResponse.json(
      { error: `Upstream categories request failed: ${res.status}` },
      { status: 502 }
    );
  }

  const data = (await res.json()) as GetCategoriesResponse;

  const translate = (categories: Category[]): Category[] =>
    categories.map((c) => ({
      ...c,
      name: translateCategoryName(c.name, locale),
      children: c.children ? translate(c.children) : c.children,
    }));

  return NextResponse.json({
    ...data,
    categories: translate(data.categories ?? []),
  });
}
