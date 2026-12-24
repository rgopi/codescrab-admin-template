/** Seat plans for halls, buses and rooms. The builder and the booking pages use the same data. */
export type SeatKind = 'seat' | 'accessible' | 'blocked';
export interface SeatType {
  id: string;
  label: string;
  /** Price of one seat. Blocked places have none. */
  price: number;
  /** `accessible` seats are shown with a symbol. `blocked` places cannot be booked. */
  kind: SeatKind;
  /** Number from 1 to 5 for the colour. */
  tone: 1 | 2 | 3 | 4 | 5;
}
/** One place in the grid. `null` is an aisle. */
export type SeatCell = { id: string; type: string } | null;
export interface SeatPlan {
  version: 1;
  id: string;
  name: string;
  /** What the seats look at. */
  front: 'screen' | 'driver';
  types: SeatType[];
  rows: { label: string; cells: SeatCell[] }[];
}
export interface Numbering {
  /** Which side number 1 is on, seen from the seats. */
  from: 'left' | 'right';
  rows: 'letters' | 'numbers';
}
export const MAX_ROWS = 26;
export const MAX_COLUMNS = 30;
export const HALL_TYPES: SeatType[] = [
  { id: 'standard', label: 'Standard', price: 180, kind: 'seat', tone: 1 },
  { id: 'premium', label: 'Premium', price: 260, kind: 'seat', tone: 2 },
  { id: 'recliner', label: 'Recliner', price: 420, kind: 'seat', tone: 3 },
  { id: 'accessible', label: 'Accessible', price: 180, kind: 'accessible', tone: 4 },
  { id: 'blocked', label: 'Blocked', price: 0, kind: 'blocked', tone: 5 },
];

export const rowName = (i: number, style: Numbering['rows'] = 'letters') => (style === 'letters' ? String.fromCharCode(65 + (i % 26)) : String(i + 1));
export const typeOf = (p: SeatPlan, cell: SeatCell) => (cell ? p.types.find((t) => t.id === cell.type) : undefined);
export const seatsOf = (p: SeatPlan) => p.rows.flatMap((r) => r.cells.filter((c): c is NonNullable<SeatCell> => !!c));
export const findSeat = (p: SeatPlan, id: string) => seatsOf(p).find((c) => c.id === id);
export const canBook = (p: SeatPlan, cell: SeatCell) => !!cell && (typeOf(p, cell)?.kind ?? 'blocked') !== 'blocked';
export const priceOfSeats = (p: SeatPlan, ids: string[]) => ids.reduce((n, id) => n + (typeOf(p, findSeat(p, id) ?? null)?.price ?? 0), 0);

/** Gives every row a name and every seat a number. Aisles are skipped. */
export function renumber(p: SeatPlan, { from, rows }: Numbering = { from: 'left', rows: 'letters' }): SeatPlan {
  return {
    ...p,
    rows: p.rows.map((r, i) => {
      const label = rowName(i, rows);
      const total = r.cells.filter(Boolean).length;
      let n = 0;
      return { label, cells: r.cells.map((c) => (c ? { ...c, id: `${label}${rows === 'numbers' ? '-' : ''}${from === 'left' ? ++n : total - n++}` } : null)) };
    }),
  };
}

export function createPlan(id: string, name: string, rows: number, columns: number, aisles: number[] = [], types = HALL_TYPES, front: SeatPlan['front'] = 'screen'): SeatPlan {
  const type = types[0]!.id;
  return renumber({ version: 1, id, name, front, types, rows: Array.from({ length: rows }, () => ({ label: '', cells: Array.from({ length: columns }, (_, c) => (aisles.includes(c) ? null : { id: '', type })) })) });
}

const freeId = (p: SeatPlan, label: string) => {
  const used = new Set(seatsOf(p).map((c) => c.id));
  let n = 1;
  while (used.has(`${label}${n}`)) n++;
  return `${label}${n}`;
};
/** Changes one place: a type id, or `null` for an aisle. Seats keep their number; a new seat gets the next free one. */
export function paint(p: SeatPlan, row: number, column: number, type: string | null): SeatPlan {
  const old = p.rows[row]?.cells[column];
  if (old === undefined || (old?.type ?? null) === type) return p;
  const cell: SeatCell = type === null ? null : { id: old?.id ?? freeId(p, p.rows[row]!.label), type };
  return { ...p, rows: p.rows.map((r, i) => (i === row ? { ...r, cells: r.cells.map((c, k) => (k === column ? cell : c)) } : r)) };
}
export const paintRow = (p: SeatPlan, row: number, type: string | null) => p.rows[row]!.cells.reduce<SeatPlan>((next, c, k) => (c || type === null ? paint(next, row, k, type) : next), p);
export const paintColumn = (p: SeatPlan, column: number, type: string | null) => p.rows.reduce<SeatPlan>((next, _, i) => paint(next, i, column, type), p);
export const renameSeat = (p: SeatPlan, row: number, column: number, id: string): SeatPlan => ({ ...p, rows: p.rows.map((r, i) => (i === row ? { ...r, cells: r.cells.map((c, k) => (k === column && c ? { ...c, id: id.trim() } : c)) } : r)) });

/** Adds or removes rows at the back and columns on the right. */
export function resizePlan(p: SeatPlan, rows: number, columns: number): SeatPlan {
  const type = p.types.find((t) => t.kind === 'seat')?.id ?? p.types[0]!.id;
  const width = Math.min(MAX_COLUMNS, Math.max(1, columns));
  let next: SeatPlan = { ...p, rows: p.rows.slice(0, Math.min(MAX_ROWS, Math.max(1, rows))).map((r) => ({ ...r, cells: r.cells.slice(0, width) })) };
  while (next.rows.length < Math.min(MAX_ROWS, rows)) {
    const names = new Set(next.rows.map((r) => r.label));
    const label = Array.from({ length: MAX_ROWS }, (_, i) => rowName(i)).find((x) => !names.has(x)) ?? String(next.rows.length + 1);
    next = { ...next, rows: [...next.rows, { label, cells: next.rows[0]!.cells.map((c) => (c ? { id: '', type } : null)) }] };
  }
  const names = new Set(seatsOf(next).map((c) => c.id).filter(Boolean));
  return {
    ...next,
    rows: next.rows.map((r) => {
      let n = 0;
      const make = () => { do n++; while (names.has(`${r.label}${n}`)); const id = `${r.label}${n}`; names.add(id); return id; };
      const cells = [...r.cells, ...Array.from({ length: width - r.cells.length }, () => ({ id: '', type }))];
      return { ...r, cells: cells.map((c) => (c && !c.id ? { ...c, id: make() } : c)) };
    }),
  };
}

export interface PlanIssue { message: string; seats: string[] }
export function validatePlan(p: SeatPlan): PlanIssue[] {
  const out: PlanIssue[] = [];
  if (!p.name.trim()) out.push({ message: 'Give the plan a name.', seats: [] });
  const all = seatsOf(p);
  if (!all.some((c) => canBook(p, c))) out.push({ message: 'The plan has no seat that can be booked.', seats: [] });
  const count = new Map<string, number>();
  all.forEach((c) => count.set(c.id, (count.get(c.id) ?? 0) + 1));
  const twice = [...count].filter(([id, n]) => id && n > 1).map(([id]) => id);
  if (twice.length) out.push({ message: `Used more than once: ${twice.join(', ')}.`, seats: twice });
  if (count.has('')) out.push({ message: 'Some seats have no number.', seats: [''] });
  const free = p.types.filter((t) => t.kind !== 'blocked' && !(t.price > 0) && all.some((c) => c.type === t.id));
  if (free.length) out.push({ message: `Set a price for ${free.map((t) => t.label.toLowerCase()).join(', ')}.`, seats: [] });
  return out;
}

export interface PlanTotals { seats: number; income: number; byType: { type: SeatType; count: number }[] }
/** Seats that can be booked, and the income when all are sold. */
export function planTotals(p: SeatPlan): PlanTotals {
  const all = seatsOf(p);
  const byType = p.types.map((type) => ({ type, count: all.filter((c) => c.type === type.id).length }));
  const open = byType.filter((x) => x.type.kind !== 'blocked');
  return { byType, seats: open.reduce((n, x) => n + x.count, 0), income: open.reduce((n, x) => n + x.count * x.type.price, 0) };
}

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
/** Checks data from a file or the browser store. Throws an error that says what is wrong. */
export function parsePlan(input: unknown): SeatPlan {
  const v: unknown = typeof input === 'string' ? JSON.parse(input) : input;
  if (!isObject(v) || !Array.isArray(v.types) || !Array.isArray(v.rows)) throw new Error('This is not a seat plan.');
  const types = v.types.map((t): SeatType => {
    if (!isObject(t) || typeof t.id !== 'string' || typeof t.label !== 'string') throw new Error('A seat type has no id or label.');
    return { id: t.id, label: t.label, price: Math.max(0, Number(t.price) || 0), kind: t.kind === 'accessible' || t.kind === 'blocked' ? t.kind : 'seat', tone: ([1, 2, 3, 4, 5] as const).find((n) => n === t.tone) ?? 1 };
  });
  const known = new Set(types.map((t) => t.id));
  const rows = v.rows.map((r, i) => {
    if (!isObject(r) || !Array.isArray(r.cells)) throw new Error(`Row ${i + 1} has no seats.`);
    return {
      label: typeof r.label === 'string' ? r.label : rowName(i),
      cells: r.cells.map((c): SeatCell => {
        if (c === null) return null;
        if (!isObject(c) || typeof c.id !== 'string' || typeof c.type !== 'string') throw new Error(`Row ${i + 1} has a seat without a number or type.`);
        if (!known.has(c.type)) throw new Error(`Seat ${c.id} has the unknown type "${c.type}".`);
        return { id: c.id, type: c.type };
      }),
    };
  });
  const width = rows[0]?.cells.length ?? 0;
  if (!rows.length || !width) throw new Error('The plan has no rows.');
  if (rows.length > MAX_ROWS || width > MAX_COLUMNS) throw new Error(`A plan can have ${MAX_ROWS} rows and ${MAX_COLUMNS} columns at most.`);
  if (rows.some((r) => r.cells.length !== width)) throw new Error('Every row must have the same number of places.');
  return { version: 1, id: typeof v.id === 'string' ? v.id : 'plan', name: typeof v.name === 'string' ? v.name : 'Imported plan', front: v.front === 'driver' ? 'driver' : 'screen', types, rows };
}

/** Adds or removes a seat. Returns the same list when the limit is reached. */
export const toggleSeat = (list: string[], id: string, max = Infinity) => (list.includes(id) ? list.filter((x) => x !== id) : list.length >= max ? list : [...list, id]);
/** Sample seats that are already sold. The same key always gives the same seats. */
export function sampleTaken(p: SeatPlan, key: string, share = 0.3): string[] {
  let s = [...key].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 17);
  return seatsOf(p).filter((c) => { s = (s * 1664525 + 1013904223) >>> 0; return canBook(p, c) && s / 4294967296 < share; }).map((c) => c.id);
}
