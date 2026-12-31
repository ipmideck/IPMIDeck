import i18n from "@/i18n";
import { intlLocale } from "@/i18n/languages";

const formatters = new Map<string, Intl.NumberFormat>();

/**
 * A reading as the interface language writes it: "21,5" in Italian, "21.5" in English.
 * With `digits`, always that many decimals; without, those the number has (three at most).
 * The language is read here and not passed, as in naturalCompare: callers are not only components.
 */
export function formatNumber(value: number, digits?: number): string {
  const locale = intlLocale(i18n.resolvedLanguage);
  const key = `${locale} ${digits}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat(locale, {
      useGrouping: false,
      minimumFractionDigits: digits ?? 0,
      maximumFractionDigits: digits ?? 3,
    });
    formatters.set(key, f);
  }
  return f.format(value);
}
