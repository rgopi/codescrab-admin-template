/**
 * Mock search backend. It behaves like a server endpoint: it validates the
 * request, filters and paginates inside the "server", and answers with the
 * documented JSON shape and HTTP status codes. Replace it with your own API;
 * nothing in the SearchSelect component depends on this file.
 */
import { filterRecords } from '@/components/forms/searchSelect/searchMatch';
import type { SearchErrorResponse, SearchMode, SearchResponse } from '@/components/forms/searchSelect/types';
import cities from './data/cities.json';
import countries from './data/countries.json';
import customers from './data/customers.json';
import employees from './data/employees.json';
import products from './data/products.json';
import states from './data/states.json';

type Row = Record<string, unknown>;

/** Resource name → records and the field searched (like a table and its indexed column). */
export const RESOURCES: Record<string, { rows: Row[]; field: string }> = {
  countries: { rows: countries, field: 'name' },
  states: { rows: states, field: 'name' },
  cities: { rows: cities, field: 'name' },
  employees: { rows: employees, field: 'name' },
  customers: { rows: customers, field: 'name' },
  products: { rows: products, field: 'name' },
};

const MODES: SearchMode[] = ['startsWith', 'contains', 'endsWith'];
const MAX_LIMIT = 100;
const MAX_SEARCH = 100;

export interface MockResult {
  status: number;
  body: SearchResponse | SearchErrorResponse;
}

const fail = (status: number, message: string, errors?: Record<string, string[]>): MockResult => ({ status, body: { success: false, message, ...(errors && { errors }) } });

/** Handles GET /api/:resource?search=&page=&limit=&searchMode= (or the same fields in a POST body). */
export function handleSearch(resource: string, input: Record<string, unknown>, headers: Record<string, string> = {}): MockResult {
  const res = RESOURCES[resource];
  if (!res) return fail(404, `Unknown resource "${resource}".`);

  // Demo switches, so the error states can be shown on purpose.
  const simulate = String(input.simulate ?? '');
  if (simulate === 'error') return fail(500, `Unable to fetch ${resource}.`);
  if (simulate === 'auth' && !headers.authorization) return fail(401, 'Sign in again to search.');
  if (simulate === 'ratelimit') return fail(429, 'Too many searches. Wait a moment and try again.');

  const errors: Record<string, string[]> = {};
  const search = input.search === undefined || input.search === null ? '' : String(input.search);
  const page = Number(input.page ?? 1);
  const limit = Number(input.limit ?? 20);
  const searchMode = String(input.searchMode ?? 'contains') as SearchMode;
  if (search.length > MAX_SEARCH) errors.search = [`Search may be at most ${MAX_SEARCH} characters.`];
  if (!Number.isInteger(page) || page < 1) errors.page = ['Page must be a whole number from 1.'];
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) errors.limit = [`Limit must be a whole number from 1 to ${MAX_LIMIT}.`];
  if (!MODES.includes(searchMode)) errors.searchMode = ['Search mode must be startsWith, contains or endsWith.'];
  if (Object.keys(errors).length) return fail(422, 'The search request is not valid.', errors);

  const all = filterRecords(res.rows, search, (r) => String(r[res.field] ?? ''), { mode: searchMode });
  const total = all.length;
  const lastPage = Math.max(1, Math.ceil(total / limit));
  const data = all.slice((page - 1) * limit, page * limit);
  return {
    status: 200,
    body: {
      success: true,
      data,
      pagination: { currentPage: page, perPage: limit, total, lastPage, hasMore: page < lastPage },
      meta: { search: search.trim(), searchMode },
    },
  };
}
