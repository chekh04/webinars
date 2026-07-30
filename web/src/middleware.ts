import { NextRequest, NextResponse } from "next/server";
import type { Locale } from "@/lib/locale";
import { LOCALES, DEFAULT_LOCALE } from "@/lib/locale";

const LOCALE_COOKIE = "locale";

/**
 * Extracts locale from the request hostname without relying on build-time env vars.
 *
 * prod:   globy.com → en,  cn.globy.com → cn
 * dev:    dev.globy.com → en,  dev-cn.globy.com → cn
 * stage:  stage.globy.com → en,  stage-es.globy.com → es
 * local:  localhost → en  (use ?locale= or cookie to override)
 *
 * Strategy: take the first subdomain part, find the last "-" segment,
 * check if it is a known locale. Falls back to DEFAULT_LOCALE.
 */
function localeFromHostname(hostname: string): Locale {
  const subdomain = hostname.split(".")[0];

  // env-locale pattern: "dev-cn", "stage-es", etc.
  const dashIdx = subdomain.lastIndexOf("-");
  if (dashIdx > 0) {
    const candidate = subdomain.slice(dashIdx + 1);
    if ((LOCALES as readonly string[]).includes(candidate)) {
      return candidate as Locale;
    }
  }

  if ((LOCALES as readonly string[]).includes(subdomain)) {
    return subdomain as Locale;
  }

  return DEFAULT_LOCALE;
}

export function middleware(request: NextRequest) {
  const { nextUrl } = request;
  const hostname = (request.headers.get("host") ?? "").split(":")[0];

  let locale = localeFromHostname(hostname);
  let localeFromParam = false;

  // ── ?locale= override ─────────────────────────────────────────────────────
  // Works on every env. Sets a cookie so subsequent navigation keeps the locale.
  const paramLocale = nextUrl.searchParams.get("locale") as Locale | null;
  if (paramLocale && (LOCALES as readonly string[]).includes(paramLocale)) {
    locale = paramLocale;
    localeFromParam = true;
  }

  // ── Cookie fallback (when no subdomain and no param) ──────────────────────
  if (!localeFromParam && locale === DEFAULT_LOCALE) {
    const cookieLocale = request.cookies.get(LOCALE_COOKIE)?.value as Locale | undefined;
    if (cookieLocale && (LOCALES as readonly string[]).includes(cookieLocale)) {
      locale = cookieLocale;
    }
  }

  // ── Forward locale to server components via request header ────────────────
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-locale", locale);

  const response = NextResponse.next({ request: { headers: requestHeaders } });

  // Persist param locale in cookie for subsequent requests
  if (localeFromParam) {
    response.cookies.set(LOCALE_COOKIE, locale, { path: "/", sameSite: "lax" });
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
