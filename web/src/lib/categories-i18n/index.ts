import type { Locale } from "@/lib/locale";

import en from "./en.json";
import es from "./es.json";
import pt from "./pt.json";
import cn from "./cn.json";
import tr from "./tr.json";

type CategoryNameMap = Record<string, string>;

const maps: Record<Locale, CategoryNameMap> = { en, es, pt, cn, tr };

// Mirrors the main site's toSnakeCaseFixed: any non-alphanumeric char → "_".
function toSnakeCaseFixed(str: string): string {
  if (!str) return "";
  return str
    .replace(/\s+/g, "_")
    .replace(/[^a-zA-Z0-9_]/g, "_")
    .replace(/__+/g, "_")
    .replace(/^_/, "")
    .toUpperCase();
}

// Mirrors the main site's legacy toSnakeCase (kept for older keys).
function toSnakeCaseLegacy(str: string): string {
  if (!str) return "";
  return str
    .replace(/\s+/g, "_")
    .replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)
    .replace(/__+/g, "_")
    .replace(/^_/, "")
    .toUpperCase();
}

const cleanValue = (value: string): string =>
  (value ?? "").replace(/[\u200B-\u200D\uFEFF]/g, "").trim();

// Translates a category name using the static CATEGORY.* keys, matching the
// main site: try the strict key, then the legacy key, else the raw name.
export function translateCategoryName(name: string, locale: Locale): string {
  if (!name) return "";
  const map = maps[locale];
  if (!map) return name;

  const fixed = map[toSnakeCaseFixed(name)];
  if (fixed != null) return cleanValue(fixed);

  const legacy = map[toSnakeCaseLegacy(name)];
  if (legacy != null) return cleanValue(legacy);

  return name;
}
