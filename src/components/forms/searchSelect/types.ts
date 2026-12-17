/**
 * Shared contract between the SearchSelect component, its data providers and
 * any backend. The same request and response shapes are documented in
 * docs/dynamic-search-dropdown-api.md and used by the Core PHP, Laravel and
 * Express examples in examples/search-api/.
 */

export type SearchMode = 'startsWith' | 'contains' | 'endsWith';
export type DataSource = 'local' | 'remote' | 'hybrid';
export type OptionValue = string | number;
/** Any record: { id: 1, name: 'Chennai', ... }. */
export type OptionRecord = Record<string, unknown>;

export interface SearchMatchOptions {
  mode?: SearchMode;
  caseSensitive?: boolean;
}

/** Query sent to a provider (and, as query string or JSON body, to the API). */
export interface SearchRequest {
  search: string;
  page: number;
  limit: number;
  searchMode: SearchMode;
}

export interface SearchPagination {
  currentPage: number;
  perPage: number;
  total: number;
  lastPage: number;
  hasMore: boolean;
}

/** Successful API response. `data` and `pagination.hasMore` are required; the rest is optional. */
export interface SearchResponse<T = OptionRecord> {
  success: true;
  data: T[];
  pagination: SearchPagination;
  meta?: { search: string; searchMode: SearchMode; [key: string]: unknown };
}

/** Error API response. */
export interface SearchErrorResponse {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
}

/** One page of results as the component sees it. */
export interface SearchPage<T = OptionRecord> {
  items: T[];
  hasMore: boolean;
  total?: number;
}

/** Fetches one page. Must honour `signal` so stale requests can be cancelled. */
export type SearchProvider<T = OptionRecord> = (request: SearchRequest, signal: AbortSignal) => Promise<SearchPage<T>>;
