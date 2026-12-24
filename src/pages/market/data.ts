/**
 * Invented companies and prices for the market pages. Prices come from a random
 * walk in the browser. To use real data, fill `quotes` from your provider and
 * return its candles from `series`.
 */
import type { Candle } from '@/plugins/charts/MoreCharts';
import { seeded } from '@/utilities/random';
import { createStore, newId, readArray } from '@/utilities/store';

export interface Company { symbol: string; name: string; sector: string; start: number; /** Trading days since listing. */ days: number; drift: number; volume: number }
export const COMPANIES: Company[] = [
  { symbol: 'NILA', name: 'Nila Software', sector: 'Technology', start: 820, days: 750, drift: 0.0011, volume: 1_900_000 },
  { symbol: 'KORA', name: 'Kora Cloud', sector: 'Technology', start: 340, days: 750, drift: 0.0014, volume: 2_700_000 },
  { symbol: 'VAYU', name: 'Vayu Wind Power', sector: 'Energy', start: 145, days: 750, drift: 0.0008, volume: 4_100_000 },
  { symbol: 'SURA', name: 'Sura Solar', sector: 'Energy', start: 96, days: 600, drift: -0.0004, volume: 5_200_000 },
  { symbol: 'AROG', name: 'Arogya Labs', sector: 'Healthcare', start: 1240, days: 750, drift: 0.0006, volume: 620_000 },
  { symbol: 'MEDI', name: 'Medivana Clinics', sector: 'Healthcare', start: 480, days: 750, drift: 0.0002, volume: 880_000 },
  { symbol: 'DHAN', name: 'Dhanya Bank', sector: 'Finance', start: 610, days: 750, drift: 0.0005, volume: 3_300_000 },
  { symbol: 'KOSH', name: 'Kosha Insurance', sector: 'Finance', start: 275, days: 750, drift: -0.0002, volume: 1_100_000 },
  { symbol: 'ANNA', name: 'Annam Foods', sector: 'Consumer', start: 2150, days: 750, drift: 0.0004, volume: 340_000 },
  { symbol: 'VASA', name: 'Vasana Retail', sector: 'Consumer', start: 190, days: 750, drift: 0.0003, volume: 2_050_000 },
  { symbol: 'LOHA', name: 'Loha Metals', sector: 'Industry', start: 405, days: 750, drift: -0.0005, volume: 2_600_000 },
  { symbol: 'NAVA', name: 'Nava Drones', sector: 'Industry', start: 120, days: 24, drift: 0.004, volume: 6_400_000 },
];
export const companyBy = (symbol?: string) => COMPANIES.find((c) => c.symbol === symbol?.toUpperCase());

interface Day extends Candle { date: Date; volume: number }
const round = (v: number) => Math.round(v * 100) / 100;
/** The last `n` weekdays, oldest first, ending on the last weekday before today or today. */
function weekdays(n: number, today = new Date()): Date[] {
  const out: Date[] = [];
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  while (out.length < n) {
    if (d.getDay() % 6) out.push(new Date(d));
    d.setDate(d.getDate() - 1);
  }
  return out.reverse();
}
const HISTORY = new Map<string, Day[]>();
export function history(c: Company): Day[] {
  let days = HISTORY.get(c.symbol);
  if (!days) {
    const r = seeded(c.symbol.split('').reduce((n, ch) => n * 31 + ch.charCodeAt(0), 7) % 100_000);
    let close = c.start;
    days = weekdays(c.days).map((date) => {
      const open = close * (1 + (r() - 0.5) * 0.008);
      close = Math.max(5, open * (1 + c.drift + (r() - 0.5) * 0.036));
      return { date, label: '', open: round(open), close: round(close), high: round(Math.max(open, close) * (1 + r() * 0.01)), low: round(Math.min(open, close) * (1 - r() * 0.01)), volume: Math.round(c.volume * (0.6 + r() * 0.9)) };
    });
    HISTORY.set(c.symbol, days);
  }
  return days;
}

export const RANGES = ['1D', '1W', '1M', '3M', '1Y', 'All'] as const;
export type Range = (typeof RANGES)[number];
const DAYS: Record<Exclude<Range, '1D' | 'All'>, number> = { '1W': 5, '1M': 22, '3M': 66, '1Y': 250 };
const short = (d: Date, year?: boolean) => d.toLocaleDateString('en-IN', year ? { month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' });

/** Bars for a chart. Long ranges are joined into at most about 60 bars. Undefined when the company was not listed that long. */
export function series(c: Company, range: Range): (Candle & { volume: number })[] | undefined {
  const all = history(c);
  if (range === '1D') {
    const day = all.at(-1)!;
    const r = seeded(c.symbol.length * 97 + day.date.getDate());
    let price = day.open;
    return Array.from({ length: 26 }, (_, i) => {
      const open = price;
      // Drift towards the closing price so the day ends where the history says.
      price = i === 25 ? day.close : open + (day.close - open) / (26 - i) + (r() - 0.5) * day.open * 0.004;
      const minutes = 555 + i * 15;
      return { label: `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`, open: round(open), close: round(price), high: round(Math.max(open, price) * (1 + r() * 0.0015)), low: round(Math.min(open, price) * (1 - r() * 0.0015)), volume: Math.round((day.volume / 26) * (0.6 + r() * 0.8)) };
    });
  }
  if (range !== 'All' && all.length < DAYS[range]) return undefined;
  const days = range === 'All' ? all : all.slice(-DAYS[range]);
  const size = Math.max(1, Math.ceil(days.length / 62));
  const out: (Candle & { volume: number })[] = [];
  for (let i = 0; i < days.length; i += size) {
    const part = days.slice(i, i + size);
    out.push({ label: short(part[0]!.date, days.length > 120), open: part[0]!.open, close: part.at(-1)!.close, high: Math.max(...part.map((d) => d.high)), low: Math.min(...part.map((d) => d.low)), volume: part.reduce((n, d) => n + d.volume, 0) });
  }
  return out;
}

/* ---------- simulated live prices ---------- */
export interface Quote { price: number; previous: number; volume: number }
export type Quotes = Record<string, Quote>;
export const quotes = createStore<Quotes>(Object.fromEntries(COMPANIES.map((c) => { const h = history(c); return [c.symbol, { price: h.at(-1)!.close, previous: h.at(-2)!.close, volume: h.at(-1)!.volume }]; })));
export const change = (q: Quote) => q.price - q.previous;
export const changePct = (q: Quote) => (change(q) / q.previous) * 100;
export const tick = (all: Quotes, random = Math.random): Quotes => Object.fromEntries(Object.entries(all).map(([s, q]) => [s, { ...q, price: round(Math.max(1, q.price * (1 + (random() - 0.5) * 0.003))), volume: q.volume + Math.round(random() * 900) }]));

let watchers = 0;
let timer: ReturnType<typeof setInterval> | undefined;
/** Starts the simulated feed while somebody is watching. Returns the function that stops it. */
export function startFeed(ms = 2000) {
  watchers++;
  timer ??= setInterval(() => {
    quotes.set((q) => tick(q));
    const next = checkAlerts(alerts.get(), quotes.get());
    if (next !== alerts.get()) alerts.set(next);
  }, ms);
  return () => {
    if (--watchers) return;
    clearInterval(timer);
    timer = undefined;
  };
}

/* ---------- watchlist, alerts and holdings ---------- */
export const watchlist = createStore<string[]>(['NILA', 'VAYU', 'DHAN', 'ANNA', 'NAVA'], { key: 'codescrab:market-watchlist', read: (v) => (Array.isArray(v) ? v.filter((s): s is string => typeof s === 'string' && !!companyBy(s)) : undefined) });
export const toggleWatch = (symbol: string) => watchlist.set((l) => (l.includes(symbol) ? l.filter((s) => s !== symbol) : [...l, symbol]));

export interface PriceAlert { id: string; symbol: string; when: 'above' | 'below'; price: number; on: boolean; hitAt?: string }
export const alerts = createStore<PriceAlert[]>(
  [{ id: 'a1', symbol: 'NILA', when: 'below', price: 500, on: true }, { id: 'a2', symbol: 'DHAN', when: 'above', price: 5000, on: true }],
  { key: 'codescrab:market-alerts', read: readArray<PriceAlert>((a) => typeof a.id === 'string' && !!companyBy(String(a.symbol)) && (a.when === 'above' || a.when === 'below') && typeof a.price === 'number') },
);
export const addAlert = (a: Pick<PriceAlert, 'symbol' | 'when' | 'price'>) => alerts.set((l) => [{ ...a, id: newId('al'), on: true }, ...l]);
/** Marks alerts whose price was reached. An alert fires once, until it is switched on again. Returns the same list when nothing changed. */
export function checkAlerts(list: PriceAlert[], now: Quotes, at = new Date().toISOString()): PriceAlert[] {
  const hit = (a: PriceAlert) => a.on && !!now[a.symbol] && (a.when === 'above' ? now[a.symbol]!.price >= a.price : now[a.symbol]!.price <= a.price);
  return list.some(hit) ? list.map((a) => (hit(a) ? { ...a, on: false, hitAt: at } : a)) : list;
}

export const HOLDINGS = ([['NILA', 40, 300], ['VAYU', 220, 400], ['DHAN', 65, 200], ['ANNA', 12, 500], ['SURA', 300, 260], ['AROG', 15, 120]] as const).map(([symbol, shares, daysAgo]) => ({ symbol, shares, cost: history(companyBy(symbol)!).at(-daysAgo)!.close }));
/** Value of the sample holdings on each bar of a range. */
export function portfolioSeries(range: Exclude<Range, '1D' | 'All'>) {
  const parts = HOLDINGS.map((h) => ({ shares: h.shares, bars: series(companyBy(h.symbol)!, range)! }));
  return parts[0]!.bars.map((b, i) => ({ label: b.label, value: Math.round(parts.reduce((n, p) => n + p.shares * (p.bars[i]?.close ?? p.bars.at(-1)!.close), 0)) }));
}
