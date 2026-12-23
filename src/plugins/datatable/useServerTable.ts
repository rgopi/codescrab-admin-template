import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

/** The paginated answer the hook expects. See docs/data-table-api.md. */
export interface ServerPage<T> {
  data: T[];
  meta: { current_page: number; per_page: number; total: number; last_page: number };
  links?: { first: string; last: string; prev: string | null; next: string | null };
}

export interface ServerTableOptions {
  /** Endpoint, e.g. "/api/records". */
  url: string;
  /** Defaults to the browser's fetch. Pass a mock, or a wrapper that adds the auth header. */
  fetcher?: typeof fetch;
  pageSize?: number;
  sort?: string;
  direction?: 'asc' | 'desc';
  /** First filter values; empty strings are not sent. */
  filters?: Record<string, string>;
  /** Wait after typing before searching, in ms. */
  debounce?: number;
  /** Page size used while an export loads every page. Your API must allow it. */
  exportPageSize?: number;
}

/**
 * State of a server-driven table. Every change of page, size, sort, search or
 * filter sends one request; older requests are cancelled. Changing the search,
 * a filter, the sort or the page size goes back to page 1, in the same request.
 */
export function useServerTable<T>({ url, fetcher = fetch, pageSize: initialSize = 10, sort: initialSort = 'id', direction: initialDir = 'asc', filters: initialFilters = {}, debounce = 300, exportPageSize = 200 }: ServerTableOptions) {
  const [page, setPage] = useState(1);
  const [pageSize, setSize] = useState(initialSize);
  const [sort, setSortKey] = useState(initialSort);
  const [direction, setDirection] = useState<'asc' | 'desc'>(initialDir);
  const [search, setSearchText] = useState('');
  const [filters, setFilters] = useState(initialFilters);
  const [first] = useState(initialFilters);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<ServerPage<T> | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  // What the server was last asked for. Typing changes `search` and `filters` at
  // once and this a moment later, together with the page, so no request mixes
  // the old filters with page 1.
  const [applied, setApplied] = useState({ search: '', filters: initialFilters });
  const wait = useRef(0);
  useEffect(() => {
    if (applied.search === search && applied.filters === filters) return;
    const timer = setTimeout(() => {
      setApplied({ search, filters });
      setPage(1);
    }, wait.current);
    return () => clearTimeout(timer);
  }, [search, filters, applied]);

  const build = useCallback(
    (at: number, size: number, text: string, values: Record<string, string>) => {
      const params = new URLSearchParams({ page: String(at), per_page: String(size), sort, direction });
      if (text.trim()) params.set('search', text.trim());
      for (const [k, v] of Object.entries(values)) if (v) params.set(k, v);
      return `${url}?${params}`;
    },
    [url, sort, direction],
  );
  const request = useMemo(() => build(page, pageSize, applied.search, applied.filters), [build, page, pageSize, applied]);
  const load = useCallback(
    async (address: string, signal?: AbortSignal) => {
      const res = await fetcher(address, { signal, headers: { Accept: 'application/json' } });
      const body = await res.json();
      if (!res.ok) throw new Error((body as { message?: string }).message ?? `The server answered ${res.status}.`);
      return body as ServerPage<T>;
    },
    [fetcher],
  );

  useEffect(() => {
    const ctrl = new AbortController();
    setStatus('loading');
    load(request, ctrl.signal)
      .then((body) => {
        if (ctrl.signal.aborted) return;
        setResult(body);
        setStatus('ready');
        // The server may answer with an earlier page when the result shrank.
        setPage(body.meta.current_page);
      })
      .catch((e: unknown) => {
        if (ctrl.signal.aborted) return;
        setError(e instanceof Error ? e.message : 'The records could not be loaded.');
        setStatus('error');
      });
    return () => ctrl.abort();
  }, [request, load, attempt]);

  /** Every record that matches the search and filters shown now, in the current order. */
  const fetchAll = useCallback(
    async (signal?: AbortSignal) => {
      const all: T[] = [];
      for (let at = 1; ; at++) {
        const body = await load(build(at, exportPageSize, search, filters), signal);
        all.push(...body.data);
        if (at >= body.meta.last_page) return all;
      }
    },
    [load, build, exportPageSize, search, filters],
  );

  const setSearch = useCallback(
    (v: string) => {
      wait.current = debounce;
      setSearchText(v);
    },
    [debounce],
  );
  /** Pass `typing` for text and number fields, so the request waits for a pause. */
  const setFilter = useCallback(
    (key: string, value: string, typing = false) => {
      wait.current = typing ? debounce : 0;
      setFilters((f) => ({ ...f, [key]: value }));
    },
    [debounce],
  );
  const setPageSize = useCallback((n: number) => {
    setSize(n);
    setPage(1);
  }, []);
  const setSort = useCallback((key: string, dir: 'asc' | 'desc') => {
    setSortKey(key);
    setDirection(dir);
    setPage(1);
  }, []);
  const reset = useCallback(() => {
    wait.current = 0;
    setSearchText('');
    setFilters(Object.fromEntries(Object.keys(first).map((k) => [k, ''])));
  }, [first]);

  return {
    rows: result?.data ?? [],
    total: result?.meta.total ?? 0,
    page,
    pageSize,
    sort,
    direction,
    search,
    filters,
    status,
    error,
    /** Last request sent, for logs and demos. */
    request,
    response: result,
    filtered: !!search.trim() || Object.values(filters).some(Boolean),
    setPage,
    setPageSize,
    setSort,
    setSearch,
    setFilter,
    reset,
    fetchAll,
    reload: useCallback(() => setAttempt((n) => n + 1), []),
  };
}
export type ServerTableState<T> = ReturnType<typeof useServerTable<T>>;
