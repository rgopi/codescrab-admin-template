/** Rules for moving items between two lists. Works on ids, so nothing can be lost or doubled. */
export interface TransferItem {
  id: string;
  label: string;
  description?: string;
  icon?: string;
  badge?: string;
  /** Extra text at the end of the row, such as a price. */
  meta?: string;
  /** Items with the same group sit under one heading. */
  group?: string;
  /** Locked: it stays in the list it is in. */
  disabled?: boolean;
}
export interface TransferLimits {
  min?: number;
  max?: number;
}
export interface TransferResult {
  value: string[];
  moved: string[];
  /** Set when a limit stopped some or all of the items. */
  reason?: string;
}

/** Known ids only, each once. */
export const cleanValue = (items: TransferItem[], value: string[]) => [...new Set(value)].filter((id) => items.some((i) => i.id === id));

export function transfer(items: TransferItem[], value: string[], ids: string[], to: 'selected' | 'available', { min = 0, max = Infinity }: TransferLimits = {}): TransferResult {
  const current = cleanValue(items, value);
  const chosen = new Set(current);
  const wanted = [...new Set(ids)].filter((id) => items.some((i) => i.id === id && !i.disabled) && chosen.has(id) === (to === 'available'));
  const room = to === 'selected' ? Math.max(0, max - current.length) : Math.max(0, current.length - min);
  const moved = wanted.slice(0, room);
  const reason = moved.length === wanted.length ? undefined : to === 'selected' ? `You can choose at most ${max}.` : `Keep at least ${min}.`;
  const gone = new Set(moved);
  return { value: to === 'selected' ? [...current, ...moved] : current.filter((id) => !gone.has(id)), moved, reason };
}

/** Moves one chosen item up (-1) or down (1). */
export function reorder(value: string[], id: string, by: -1 | 1): string[] {
  const i = value.indexOf(id);
  const j = i + by;
  if (i < 0 || j < 0 || j >= value.length) return value;
  const next = [...value];
  [next[i], next[j]] = [next[j]!, next[i]!];
  return next;
}
