import { filterRecords } from './searchMatch';
import type { OptionRecord, SearchErrorResponse, SearchPage, SearchProvider, SearchRequest, SearchResponse } from './types';

/** Thrown for failed requests; `status` is the HTTP status (0 for network errors). */
export class SearchApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;
  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message);
    this.name = 'SearchApiError';
    this.status = status;
    this.errors = errors;
  }
}

export interface ApiConfig {
  /** Endpoint, for example '/api/customers'. */
  url: string;
  /** Default 'GET': parameters go in the query string. 'POST' sends them as a JSON body. */
  method?: 'GET' | 'POST';
  /** Request parameter names, if your API uses others. Defaults: search, page, limit, searchMode. */
  params?: { search?: string; page?: string; limit?: string; searchMode?: string };
  /** Extra fixed parameters, for example { status: 'active' }. */
  extraParams?: Record<string, string | number | boolean>;
  /** Headers such as Authorization. A function is called for every request (fresh tokens). */
  headers?: Record<string, string> | (() => Record<string, string>);
  /** 'include' sends cookies to another origin (Laravel Sanctum SPA auth). */
  credentials?: RequestCredentials;
  /** Turns a non-standard response into a page. Default reads the documented shape. */
  mapResponse?: (json: unknown) => SearchPage;
  /** fetch replacement (the demos pass the mock API here). Default window.fetch. */
  fetcher?: typeof fetch;
}

const statusText: Record<number, string> = {
  400: 'The search request was not valid.',
  401: 'Sign in again to search.',
  403: 'You do not have access to these results.',
  404: 'The search address was not found.',
  422: 'Check the search text and try again.',
  429: 'Too many searches. Wait a moment and try again.',
  500: 'The server could not finish the search. Try again.',
};

/** Reads the documented response shape: { success, data, pagination: { hasMore, total } }. */
export function readStandardResponse(json: unknown): SearchPage {
  const body = json as Partial<SearchResponse> | null;
  if (!body || !Array.isArray(body.data)) throw new SearchApiError('The server sent results in an unexpected format.', 200);
  return { items: body.data, hasMore: !!body.pagination?.hasMore, total: body.pagination?.total };
}

/** Provider for a real (or mock) HTTP search endpoint. */
export function createApiProvider(config: ApiConfig): SearchProvider {
  const { url, method = 'GET', params = {}, extraParams, headers, credentials, mapResponse = readStandardResponse, fetcher } = config;
  const names = { search: params.search ?? 'search', page: params.page ?? 'page', limit: params.limit ?? 'limit', searchMode: params.searchMode ?? 'searchMode' };

  return async (req: SearchRequest, signal: AbortSignal) => {
    const values: Record<string, string> = {
      [names.search]: req.search,
      [names.page]: String(req.page),
      [names.limit]: String(req.limit),
      [names.searchMode]: req.searchMode,
    };
    for (const [k, v] of Object.entries(extraParams ?? {})) values[k] = String(v);
    const h: Record<string, string> = { Accept: 'application/json', ...(typeof headers === 'function' ? headers() : headers) };
    let target = url;
    const init: RequestInit = { method, signal, credentials, headers: h };
    if (method === 'GET') target += (url.includes('?') ? '&' : '?') + new URLSearchParams(values).toString();
    else {
      h['Content-Type'] = 'application/json';
      init.body = JSON.stringify({ ...extraParams, [names.search]: req.search, [names.page]: req.page, [names.limit]: req.limit, [names.searchMode]: req.searchMode });
    }

    let res: Response;
    try {
      res = await (fetcher ?? fetch)(target, init);
    } catch (e) {
      if (signal.aborted) throw e;
      throw new SearchApiError('Could not reach the server. Check your connection and try again.', 0);
    }
    let json: unknown = null;
    try {
      json = await res.json();
    } catch {
      /* empty or non-JSON body */
    }
    if (!res.ok || (json as SearchErrorResponse | null)?.success === false) {
      const err = json as Partial<SearchErrorResponse> | null;
      throw new SearchApiError(err?.message || statusText[res.status] || `Search failed (HTTP ${res.status}).`, res.status, err?.errors);
    }
    return mapResponse(json);
  };
}

/** Provider over an in-memory array, for tests or to share one code path. */
export function createLocalProvider<T extends OptionRecord>(records: T[], labelField: string): SearchProvider<T> {
  return async (req) => {
    const all = filterRecords(records, req.search, (r) => String(r[labelField] ?? ''), { mode: req.searchMode });
    const start = (req.page - 1) * req.limit;
    return { items: all.slice(start, start + req.limit), hasMore: start + req.limit < all.length, total: all.length };
  };
}
