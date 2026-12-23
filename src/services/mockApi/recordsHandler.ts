/**
 * Mock of a paginated list endpoint: GET /api/records. Search, filters,
 * sorting and paging run here, the way a server would run them, and the
 * answer has the documented { data, meta, links } shape.
 * The full contract is in docs/data-table-api.md.
 */
import records from './data/records.json';

export interface ApiRecord {
  id: number;
  name: string;
  email: string;
  phone: string;
  city: string;
  status: string;
  category: string;
  orders: number;
  amount: number;
  /** ISO 8601, UTC. */
  created_at: string;
}

export interface PageMeta {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
}
export interface PageLinks {
  first: string;
  last: string;
  prev: string | null;
  next: string | null;
}
export interface PagedResponse<T> {
  data: T[];
  meta: PageMeta;
  links: PageLinks;
}
export interface ApiError {
  message: string;
  /** Field errors of a 422 answer. */
  errors?: Record<string, string[]>;
}

export const RECORDS = records as ApiRecord[];
export const SORTABLE = ['id', 'name', 'city', 'status', 'category', 'orders', 'amount', 'created_at'] as const;
const MAX_PER_PAGE = 200;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function handleRecords(input: Record<string, unknown>): { status: number; body: PagedResponse<ApiRecord> | ApiError } {
  const str = (k: string) => String(input[k] ?? '').trim();
  if (str('simulate') === 'error') return { status: 500, body: { message: 'The server could not load the records.' } };

  const page = Number(str('page') || 1);
  const perPage = Number(str('per_page') || 10);
  const sort = str('sort') || 'id';
  const direction = str('direction') || 'asc';
  const errors: Record<string, string[]> = {};
  if (!Number.isInteger(page) || page < 1) errors.page = ['Page must be a whole number from 1.'];
  if (!Number.isInteger(perPage) || perPage < 1 || perPage > MAX_PER_PAGE) errors.per_page = [`Per page must be a whole number from 1 to ${MAX_PER_PAGE}.`];
  if (!(SORTABLE as readonly string[]).includes(sort)) errors.sort = [`Sort must be one of: ${SORTABLE.join(', ')}.`];
  if (!['asc', 'desc'].includes(direction)) errors.direction = ['Direction must be asc or desc.'];
  for (const k of ['date_from', 'date_to']) if (str(k) && !DATE.test(str(k))) errors[k] = ['Use the format YYYY-MM-DD.'];
  for (const k of ['amount_min', 'amount_max']) if (str(k) && !Number.isFinite(Number(str(k)))) errors[k] = ['Enter a number.'];
  if (Object.keys(errors).length) return { status: 422, body: { message: 'The request is not valid.', errors } };

  const q = str('search').toLowerCase();
  // Several values are allowed, separated by commas: status=active,pending
  const list = (k: string) => str(k).toLowerCase().split(',').filter(Boolean);
  const statuses = list('status');
  const categories = list('category');
  const cities = list('city');
  const from = str('date_from');
  const to = str('date_to');
  const name = str('name').toLowerCase();
  const min = str('amount_min') ? Number(str('amount_min')) : -Infinity;
  const max = str('amount_max') ? Number(str('amount_max')) : Infinity;

  const rows = RECORDS.filter((r) => {
    const date = r.created_at.slice(0, 10);
    return (
      (!q || [r.name, r.email, r.city, String(r.id)].some((v) => v.toLowerCase().includes(q))) &&
      (!name || r.name.toLowerCase().includes(name)) &&
      r.amount >= min &&
      r.amount <= max &&
      (!statuses.length || statuses.includes(r.status)) &&
      (!categories.length || categories.includes(r.category.toLowerCase())) &&
      (!cities.length || cities.includes(r.city.toLowerCase())) &&
      (!from || date >= from) &&
      (!to || date <= to)
    );
  });
  const key = sort as (typeof SORTABLE)[number];
  const dir = direction === 'desc' ? -1 : 1;
  rows.sort((a, b) => {
    const x = a[key];
    const y = b[key];
    return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * dir || a.id - b.id;
  });

  const total = rows.length;
  const last = Math.max(1, Math.ceil(total / perPage));
  // A page past the end answers with the last page, so a filter never leaves the table empty by accident.
  const current = Math.min(page, last);
  const link = (p: number) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(input)) if (k !== 'page' && String(v ?? '') !== '') params.set(k, String(v));
    params.set('page', String(p));
    return `/api/records?${params}`;
  };
  return {
    status: 200,
    body: {
      data: rows.slice((current - 1) * perPage, current * perPage),
      meta: { current_page: current, per_page: perPage, total, last_page: last },
      links: { first: link(1), last: link(last), prev: current > 1 ? link(current - 1) : null, next: current < last ? link(current + 1) : null },
    },
  };
}
