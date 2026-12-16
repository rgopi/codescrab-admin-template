/**
 * Small date toolkit for the date and calendar plugins. Works on local time
 * and plain Date objects; no third-party date library.
 */

export type WeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export interface DateRange {
  start: Date | null;
  end: Date | null;
}
/** Dates the user may not pick: a list, a predicate, or both. */
export type DisabledDates = Date[] | ((date: Date) => boolean);

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes(), d.getSeconds());
export function addMonths(d: Date, n: number) {
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1, d.getHours(), d.getMinutes(), d.getSeconds());
  target.setDate(Math.min(d.getDate(), daysInMonth(target.getFullYear(), target.getMonth())));
  return target;
}
export const addYears = (d: Date, n: number) => addMonths(d, n * 12);
export const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
export const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
export const endOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth() + 1, 0);
export function startOfWeek(d: Date, weekStartsOn: WeekStart = 0) {
  const diff = (d.getDay() - weekStartsOn + 7) % 7;
  return startOfDay(addDays(d, -diff));
}
export const endOfWeek = (d: Date, weekStartsOn: WeekStart = 0) => addDays(startOfWeek(d, weekStartsOn), 6);

export const isSameDay = (a?: Date | null, b?: Date | null) =>
  !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
export const isSameMonth = (a?: Date | null, b?: Date | null) => !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
export const compareDay = (a: Date, b: Date) => startOfDay(a).getTime() - startOfDay(b).getTime();
export const isToday = (d: Date) => isSameDay(d, new Date());

/** True when `d` is between `start` and `end` (inclusive, order-independent). */
export function inRange(d: Date, start?: Date | null, end?: Date | null) {
  if (!start || !end) return false;
  const [a, b] = compareDay(start, end) <= 0 ? [start, end] : [end, start];
  return compareDay(d, a) >= 0 && compareDay(d, b) <= 0;
}

export function isDisabledDate(d: Date, { min, max, disabled }: { min?: Date | null; max?: Date | null; disabled?: DisabledDates }) {
  if (min && compareDay(d, min) < 0) return true;
  if (max && compareDay(d, max) > 0) return true;
  if (!disabled) return false;
  return typeof disabled === 'function' ? disabled(d) : disabled.some((x) => isSameDay(x, d));
}

/** Six weeks of days covering the month of `month`, starting on `weekStartsOn`. */
export function monthGrid(month: Date, weekStartsOn: WeekStart = 0): Date[] {
  const first = startOfWeek(startOfMonth(month), weekStartsOn);
  return Array.from({ length: 42 }, (_, i) => addDays(first, i));
}

/** ISO-8601 week number. */
export function isoWeek(d: Date) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export function weekdayNames(locale = 'en-IN', weekStartsOn: WeekStart = 0, width: 'narrow' | 'short' | 'long' = 'short') {
  const base = new Date(2024, 0, 7); // a Sunday
  return Array.from({ length: 7 }, (_, i) => addDays(base, (i + weekStartsOn) % 7).toLocaleDateString(locale, { weekday: width }));
}
export function monthNames(locale = 'en-IN', width: 'short' | 'long' = 'long') {
  return Array.from({ length: 12 }, (_, i) => new Date(2024, i, 1).toLocaleDateString(locale, { month: width }));
}

const pad = (n: number, len = 2) => String(n).padStart(len, '0');

/**
 * Formats with tokens: yyyy yy MMMM MMM MM M dd d EEEE EEE HH H hh h mm ss a.
 * Text in single quotes is copied as is, e.g. "d 'of' MMMM".
 */
export function formatDate(d: Date | null | undefined, pattern = 'dd/MM/yyyy', locale = 'en-IN') {
  if (!d || Number.isNaN(d.getTime())) return '';
  const h12 = d.getHours() % 12 || 12;
  const tokens: Record<string, () => string> = {
    yyyy: () => String(d.getFullYear()),
    yy: () => pad(d.getFullYear() % 100),
    MMMM: () => d.toLocaleDateString(locale, { month: 'long' }),
    MMM: () => d.toLocaleDateString(locale, { month: 'short' }),
    MM: () => pad(d.getMonth() + 1),
    M: () => String(d.getMonth() + 1),
    dd: () => pad(d.getDate()),
    d: () => String(d.getDate()),
    EEEE: () => d.toLocaleDateString(locale, { weekday: 'long' }),
    EEE: () => d.toLocaleDateString(locale, { weekday: 'short' }),
    HH: () => pad(d.getHours()),
    H: () => String(d.getHours()),
    hh: () => pad(h12),
    h: () => String(h12),
    mm: () => pad(d.getMinutes()),
    ss: () => pad(d.getSeconds()),
    a: () => (d.getHours() < 12 ? 'AM' : 'PM'),
  };
  return pattern.replace(/'([^']*)'|yyyy|yy|MMMM|MMM|MM|M|dd|d|EEEE|EEE|HH|H|hh|h|mm|ss|a/g, (m, lit) => (lit !== undefined ? lit : tokens[m]!()));
}

/**
 * Parses text written in a numeric pattern (yyyy, yy, MM, M, dd, d, HH, H,
 * hh, h, mm, ss, a). Returns null when the text does not match or the date
 * does not exist (for example 31/02/2026).
 */
export function parseDate(text: string, pattern = 'dd/MM/yyyy'): Date | null {
  const order: string[] = [];
  const re = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/yyyy|yy|MM|M|dd|d|HH|H|hh|h|mm|ss|a/g, (t) => {
    order.push(t);
    return t === 'a' ? '(am|pm|AM|PM)' : t === 'yyyy' ? '(\\d{4})' : '(\\d{1,2})';
  });
  const m = new RegExp(`^\\s*${re}\\s*$`).exec(text);
  if (!m) return null;
  const v: Record<string, string> = {};
  order.forEach((t, i) => (v[t] = m[i + 1]!));
  const year = v.yyyy ? +v.yyyy : v.yy ? 2000 + +v.yy : new Date().getFullYear();
  const month = +(v.MM ?? v.M ?? 1) - 1;
  const day = +(v.dd ?? v.d ?? 1);
  let hour = +(v.HH ?? v.H ?? v.hh ?? v.h ?? 0);
  if (v.a) hour = (hour % 12) + (v.a.toLowerCase() === 'pm' ? 12 : 0);
  const date = new Date(year, month, day, hour, +(v.mm ?? 0), +(v.ss ?? 0));
  if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) return null;
  return date;
}

/** Copies the time of day from `time` onto `date`. */
export const withTime = (date: Date, time: Date | null) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate(), time?.getHours() ?? 0, time?.getMinutes() ?? 0, time?.getSeconds() ?? 0);

export const sortDates = (list: Date[]) => [...list].sort((a, b) => a.getTime() - b.getTime());
