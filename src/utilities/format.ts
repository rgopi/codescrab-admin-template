/** Formatting helpers shared across pages (Indian locale defaults, overridable). */

export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let value = bytes / 1024;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i++;
  }
  return `${value.toFixed(value >= 10 ? 0 : decimals)} ${units[i]}`;
}

export function formatCurrency(value: number, currency = 'INR', locale = 'en-IN', maximumFractionDigits = 0): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits }).format(value);
}

export function formatNumber(value: number, locale = 'en-IN', options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(locale, options).format(value);
}

export function formatCompact(value: number, locale = 'en-IN'): string {
  return new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

export function formatPercent(value: number, digits = 1): string {
  return `${value > 0 ? '+' : ''}${value.toFixed(digits)}%`;
}

export function formatDate(date: Date | string, options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' }, locale = 'en-IN'): string {
  return new Intl.DateTimeFormat(locale, options).format(typeof date === 'string' ? new Date(date) : date);
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
}
