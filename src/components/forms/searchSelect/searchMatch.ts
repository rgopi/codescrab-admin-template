import type { SearchMatchOptions } from './types';

/** Trims and collapses inner whitespace; lower-cases unless case-sensitive. */
export function normalizeSearch(text: string, caseSensitive = false) {
  const t = text.trim().replace(/\s+/g, ' ');
  return caseSensitive ? t : t.toLocaleLowerCase();
}

/**
 * Where `query` matches inside `label` for the given mode, as [start, end),
 * or null. Plain string comparison (no regular expressions), so characters
 * such as `.`, `(`, `+`, `'` and `%` match literally. An empty query matches
 * everything with an empty range.
 */
export function matchRange(label: string, query: string, { mode = 'contains', caseSensitive = false }: SearchMatchOptions = {}): [number, number] | null {
  const q = normalizeSearch(query, caseSensitive);
  if (!q) return [0, 0];
  const text = caseSensitive ? label : label.toLocaleLowerCase();
  if (mode === 'startsWith') return text.trimStart().startsWith(q) ? [label.length - label.trimStart().length, label.length - label.trimStart().length + q.length] : null;
  if (mode === 'endsWith') {
    const end = text.trimEnd().length;
    return text.trimEnd().endsWith(q) ? [end - q.length, end] : null;
  }
  const i = text.indexOf(q);
  return i < 0 ? null : [i, i + q.length];
}

export function matches(label: string, query: string, options?: SearchMatchOptions) {
  return matchRange(label, query, options) !== null;
}

/** Filters records by one field. Keeps the original order. */
export function filterRecords<T>(records: T[], query: string, getLabel: (r: T) => string, options?: SearchMatchOptions): T[] {
  if (!normalizeSearch(query)) return records;
  return records.filter((r) => matches(getLabel(r), query, options));
}
