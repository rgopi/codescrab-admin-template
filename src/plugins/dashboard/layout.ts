/** Grid layout for the dashboard: 12 columns, items never overlap and move up into free space. */

export interface GridItem {
  id: string;
  /** Column 0 to 11. */
  x: number;
  /** Row, from the top. */
  y: number;
  /** Width in columns and height in rows. */
  w: number;
  h: number;
}
export const GRID_COLUMNS = 12;

export const overlaps = (a: GridItem, b: GridItem) => a.id !== b.id && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Settles the items. The one being moved keeps its place and pushes others down. */
export function settle<T extends GridItem>(items: T[], movedId?: string): T[] {
  const rank = (i: T) => (i.id === movedId ? i.y - 0.5 : i.y);
  const placed: T[] = [];
  for (const item of [...items].sort((a, b) => rank(a) - rank(b) || a.x - b.x)) {
    let y = item.y;
    const free = (at: number) => !placed.some((p) => overlaps({ ...item, y: at }, p));
    while (!free(y)) y++;
    while (y > 0 && free(y - 1)) y--;
    placed.push({ ...item, y });
  }
  // Same order as before, so React keeps each widget mounted.
  return items.map((i) => placed.find((p) => p.id === i.id)!);
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function moveItemTo<T extends GridItem>(items: T[], id: string, x: number, y: number): T[] {
  return settle(items.map((i) => (i.id === id ? { ...i, x: clamp(Math.round(x), 0, GRID_COLUMNS - i.w), y: Math.max(0, Math.round(y)) } : i)), id);
}
export function resizeItemTo<T extends GridItem>(items: T[], id: string, w: number, h: number, minW = 2, minH = 1): T[] {
  return settle(items.map((i) => (i.id === id ? { ...i, w: clamp(Math.round(w), minW, GRID_COLUMNS - i.x), h: clamp(Math.round(h), minH, 12) } : i)), id);
}
/** First free place for a new item. */
export function addItem<T extends GridItem>(items: T[], item: T): T[] {
  for (let y = 0; ; y++) for (let x = 0; x + item.w <= GRID_COLUMNS; x++) {
    const next = { ...item, x, y };
    if (!items.some((i) => overlaps(next, i))) return [...items, next];
  }
}
export const gridRows = (items: GridItem[]) => items.reduce((n, i) => Math.max(n, i.y + i.h), 0);

/** Checks saved numbers so a damaged layout still fits the grid. */
export function normalizeItem(v: Record<string, unknown>): Omit<GridItem, 'id'> {
  const n = (x: unknown, fallback: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.round(x) : fallback);
  const w = clamp(n(v.w, 4), 1, GRID_COLUMNS);
  return { w, h: clamp(n(v.h, 3), 1, 12), x: clamp(n(v.x, 0), 0, GRID_COLUMNS - w), y: clamp(n(v.y, 0), 0, 500) };
}
