import type { Language } from "../i18n";

/** Human relative time ("1 minute ago" / "منذ دقيقة") using the platform Intl. */
export function formatLastUpdate(ms: number, lang: Language): string {
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: "auto" });
  const diffSec = Math.round((ms - Date.now()) / 1000);
  const abs = Math.abs(diffSec);
  if (abs < 60) return rtf.format(Math.round(diffSec), "second");
  const diffMin = Math.round(diffSec / 60);
  if (Math.abs(diffMin) < 60) return rtf.format(diffMin, "minute");
  const diffHr = Math.round(diffMin / 60);
  if (Math.abs(diffHr) < 24) return rtf.format(diffHr, "hour");
  return rtf.format(Math.round(diffHr / 24), "day");
}

/** Locale-aware number formatting. */
export function formatNumber(n: number, lang: Language, opts?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(lang, opts).format(n);
}

/** Short clock label (HH:mm) for chart axes. */
export function formatClock(ms: number, lang: Language): string {
  return new Intl.DateTimeFormat(lang, { hour: "2-digit", minute: "2-digit" }).format(ms);
}

/** Short day label for daily charts. */
export function formatDay(ms: number, lang: Language): string {
  return new Intl.DateTimeFormat(lang, { weekday: "short" }).format(ms);
}
