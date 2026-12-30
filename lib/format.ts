/**
 * lib/format.ts
 * Display formatting shared by the dashboards: money, dates and times.
 * The API sends amounts as decimal strings ("3454.50") and dates as ISO
 * strings; these turn them into what a screen shows.
 *
 *   formatMoney("3454.5", "AED")      "AED 3,454.50"
 *   formatNumber("1249.88")           "1,249.88"
 *   formatDate("2026-12-01")          "1 Dec 2026"
 *   formatDateTime(iso)               "4 Dec 2026, 16:09"
 *   formatToday()                     "Thursday, 17 December 2026"
 *   toDateOnly(date)                  "2026-12-17" (the API's date format)
 *   parseDateOnly("2026-12-17")       a local Date, with no time-zone shift
 */

const LOCALE = "en-GB";

export function formatNumber(
  value: string | number | null | undefined,
  digits = 2,
): string {
  const n = Number(value);
  if (value === null || value === undefined || Number.isNaN(n)) return "—";
  return n.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function formatMoney(
  value: string | number | null | undefined,
  currency?: string | null,
): string {
  const amount = formatNumber(value);
  return currency ? `${currency} ${amount}` : amount;
}

/** Parses "YYYY-MM-DD" as a local date, so it never shifts a day with the time zone. */
export function parseDateOnly(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function toDateOnly(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  // A full timestamp is shown on the phone's own day; a plain date never shifts.
  const date = iso.length > 10 ? new Date(iso) : parseDateOnly(iso);
  return date.toLocaleDateString(LOCALE, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${date.toLocaleDateString(LOCALE, {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}, ${date.toLocaleTimeString(LOCALE, {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
}

export function formatToday(): string {
  return new Date().toLocaleDateString(LOCALE, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** Shows `value` as it is when it is already a phrase ("1 week ago"), formats it when it is an ISO date. */
export function formatUpdated(value: string): string {
  return /^\d{4}-\d{2}-\d{2}/.test(value) ? formatDateTime(value) : value;
}

/** 309248 → "302 KB", 1363148 → "1.3 MB". */
export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
