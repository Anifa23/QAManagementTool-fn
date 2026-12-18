/**
 * How values are written across the app (brand guide §11, NFR-UX-5).
 * Dates are en-GB and always in Kigali time, whatever the viewer's time zone.
 */

const TIME_ZONE = "Africa/Kigali";

/** What to show for a missing value. Never "N/A" or a blank. */
export const MISSING = "—";

type DateInput = Date | string | number | null | undefined;

function toDate(value: DateInput): Date | null {
  if (value === null || value === undefined || value === "") return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function parts(date: Date, options: Intl.DateTimeFormatOptions) {
  const formatted = new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, ...options });
  return Object.fromEntries(formatted.formatToParts(date).map((part) => [part.type, part.value]));
}

/** `2 Dec 2026` */
export function formatDate(value: DateInput): string {
  const date = toDate(value);
  if (!date) return MISSING;
  const p = parts(date, { day: "numeric", month: "short", year: "numeric" });
  return `${p.day} ${p.month} ${p.year}`;
}

/** `2 Dec`, for lists where the year is obvious. */
export function formatShortDate(value: DateInput): string {
  const date = toDate(value);
  if (!date) return MISSING;
  const p = parts(date, { day: "numeric", month: "short" });
  return `${p.day} ${p.month}`;
}

/** `2 Dec, 14:30` */
export function formatDateTime(value: DateInput): string {
  const date = toDate(value);
  if (!date) return MISSING;
  const p = parts(date, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  return `${p.day} ${p.month}, ${p.hour}:${p.minute}`;
}

/** `1,250,000` */
export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return MISSING;
  return value.toLocaleString("en-US");
}

/**
 * `RWF 1,250,000`. RWF has no decimals, so amounts are whole integers
 * everywhere (BR-MON-1). A fraction here means a bug upstream: show the
 * missing mark, not a rounded figure that looks right.
 */
export function formatRWF(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || !Number.isSafeInteger(amount)) return MISSING;
  const digits = Math.abs(amount).toLocaleString("en-US");
  return amount < 0 ? `-RWF ${digits}` : `RWF ${digits}`;
}

/** `92%`. With nothing to count, `whenEmpty` decides what to show. */
export function formatPercent(part: number, total: number, whenEmpty: string = MISSING): string {
  if (!Number.isFinite(part) || !Number.isFinite(total) || total <= 0) return whenEmpty;
  return `${Math.round((part / total) * 100)}%`;
}
