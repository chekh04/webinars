import type { Locale } from "@/lib/locale";

import en from "./translations/en.json";
import es from "./translations/es.json";
import pt from "./translations/pt.json";
import cn from "./translations/cn.json";
import tr from "./translations/tr.json";

export type Translations = typeof en;

const translations = { en, es, pt, cn, tr } satisfies Record<Locale, Translations>;

export function getTranslations(locale: Locale): Translations {
  return translations[locale];
}
