/** Demo web search: ranks the local records in results.json. Nothing is sent to a search engine. */
import records from './results.json';

export type ResultType = 'web' | 'news' | 'image' | 'video';
export interface SearchResult {
  id: number;
  type: ResultType;
  title: string;
  /** Fictional address, without https://. */
  url: string;
  category: string;
  description: string;
  /** News only, yyyy-mm-dd. */
  date?: string;
  /** Videos only, m:ss. */
  duration?: string;
  /** Id of a sample picture (images and videos). */
  image?: string;
}
export const RESULTS = records as SearchResult[];
export const SUGGESTED = ['dashboard', 'pricing page', 'pagination', 'filter coffee', 'travel', 'forms'];

export const queryWords = (q: string) => [...new Set(q.toLowerCase().split(/\s+/).filter((w) => w.length > 1))];

/** Records that contain every word, best match first: title before category before description. */
export function searchResults(q: string, all: SearchResult[] = RESULTS): SearchResult[] {
  const words = queryWords(q);
  if (!words.length) return [];
  return all
    .map((r) => {
      let score = 0;
      for (const w of words) {
        const s = (r.title.toLowerCase().includes(w) ? 5 : 0) + (r.category.toLowerCase().includes(w) ? 2 : 0) + (r.description.toLowerCase().includes(w) ? 1 : 0);
        if (!s) return { r, score: 0 };
        score += s;
      }
      return { r, score };
    })
    .filter((x) => x.score)
    .sort((a, b) => b.score - a.score || a.r.id - b.r.id)
    .map((x) => x.r);
}

/** Titles that contain the typed text, for the suggestion list. */
export const suggest = (q: string) => {
  const s = q.trim().toLowerCase();
  return s ? RESULTS.filter((r) => r.title.toLowerCase().includes(s)).slice(0, 6).map((r) => r.title) : [];
};

const KEY = 'codescrab-demo-searches';
export function recentSearches(): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, 6) : [];
  } catch {
    return [];
  }
}
const store = (list: string[]) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Private windows can refuse storage; recent searches are optional.
  }
  return list;
};
export const rememberSearch = (q: string) => store([q, ...recentSearches().filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 6));
export const forgetSearch = (q?: string) => store(q ? recentSearches().filter((x) => x !== q) : []);
