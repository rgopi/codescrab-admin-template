import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { filterRecords, normalizeSearch } from './searchMatch';
import type { DataSource, OptionRecord, SearchMode, SearchProvider } from './types';

export interface SearchResultsConfig<T extends OptionRecord> {
  source: DataSource;
  options: T[];
  provider?: SearchProvider<T>;
  query: string;
  /** Only search while the dropdown is open. */
  enabled: boolean;
  searchMode: SearchMode;
  caseSensitive: boolean;
  minSearchLength: number;
  debounce: number;
  pageSize: number;
  maxLocalResults: number;
  getLabel: (r: T) => string;
  getValue: (r: T) => string;
}

interface RemoteState<T> {
  key: string;
  items: T[];
  page: number;
  hasMore: boolean;
  total?: number;
  loading: boolean;
  error: string | null;
}

const idle = <T,>(key = ''): RemoteState<T> => ({ key, items: [], page: 0, hasMore: false, loading: false, error: null });

/**
 * Search state for SearchSelect: instant local filtering, and for remote and
 * hybrid sources a debounced, cancellable, cached and paginated request flow.
 * Kept apart from the UI so it can be tested or reused on its own.
 */
export function useSearchResults<T extends OptionRecord>(c: SearchResultsConfig<T>) {
  const { source, options, provider, query, enabled, searchMode, caseSensitive, minSearchLength, debounce, pageSize, maxLocalResults, getLabel, getValue } = c;
  const usesRemote = source !== 'local' && !!provider;
  const debounced = useDebouncedValue(query, usesRemote ? debounce : 0);
  const q = normalizeSearch(debounced);
  const longEnough = q.length >= minSearchLength;
  const typedEnough = normalizeSearch(query).length >= minSearchLength;

  // Local part (local and hybrid): instant, on the raw query.
  const localAll = useMemo(
    () => (source === 'remote' ? [] : filterRecords(options, query, getLabel, { mode: searchMode, caseSensitive })),
    [source, options, query, getLabel, searchMode, caseSensitive],
  );
  const local = localAll.slice(0, maxLocalResults);

  // Remote part.
  const [remote, setRemote] = useState<RemoteState<T>>(idle);
  const cache = useRef(new Map<string, { items: T[]; hasMore: boolean; total?: number }>());
  const ctrl = useRef<AbortController | null>(null);
  const key = `${searchMode}|${q}`;
  // Hybrid only asks the server when the local list is short.
  const wantRemote = usesRemote && enabled && longEnough && (source === 'remote' || localAll.length < pageSize);

  const load = useCallback(
    (page: number) => {
      if (!provider) return;
      ctrl.current?.abort();
      const cacheKey = `${key}|${page}`;
      const hit = cache.current.get(cacheKey);
      const apply = (r: { items: T[]; hasMore: boolean; total?: number }) =>
        setRemote((s) => ({ key, items: page === 1 || s.key !== key ? r.items : [...s.items, ...r.items], page, hasMore: r.hasMore, total: r.total, loading: false, error: null }));
      if (hit) return apply(hit);
      const ac = new AbortController();
      ctrl.current = ac;
      setRemote((s) => ({ ...(s.key === key ? s : idle<T>(key)), loading: true, error: null }));
      provider({ search: q, page, limit: pageSize, searchMode }, ac.signal)
        .then((r) => {
          if (ac.signal.aborted) return;
          cache.current.set(cacheKey, r);
          apply(r);
        })
        .catch((e: unknown) => {
          if (ac.signal.aborted || (e instanceof DOMException && e.name === 'AbortError')) return;
          setRemote((s) => ({ ...s, key, loading: false, error: e instanceof Error ? e.message : 'Search failed. Try again.' }));
        });
    },
    [provider, key, q, pageSize, searchMode],
  );

  useEffect(() => {
    if (!wantRemote) {
      ctrl.current?.abort();
      setRemote((s) => (s.key === '' && !s.loading ? s : idle<T>()));
      return;
    }
    load(1);
  }, [wantRemote, load]);

  // Cancel on unmount.
  useEffect(() => () => ctrl.current?.abort(), []);
  // A different provider (new URL, filters or headers) makes cached pages stale.
  useEffect(() => cache.current.clear(), [provider]);

  const current = remote.key === key ? remote : idle<T>(key);
  // Still typing (inside the debounce window) counts as loading, so "No results" never flashes.
  const typing = usesRemote && enabled && typedEnough && debounced !== query && (source === 'remote' || localAll.length < pageSize);
  const pending = typing || (wantRemote && (current.loading || current.page === 0) && !current.error);

  // Merge: local first, then remote rows whose value is not already listed.
  let items: T[];
  let remoteStart = -1;
  if (source === 'local') items = local;
  else if (source === 'remote') items = typedEnough ? current.items : [];
  else {
    const seen = new Set(local.map(getValue));
    const extra = wantRemote ? current.items.filter((r) => !seen.has(getValue(r))) : [];
    remoteStart = extra.length ? local.length : -1;
    items = [...local, ...extra];
  }

  return {
    items,
    /** Index where server rows start in a hybrid list (-1 if none). */
    remoteStart,
    /** Total local matches before the display cap. */
    localTotal: localAll.length,
    loading: pending && (typing || current.page === 0),
    loadingMore: current.loading && current.page > 0,
    error: wantRemote && !typing ? current.error : null,
    hasMore: wantRemote && current.hasMore && !current.loading,
    total: source === 'remote' ? current.total : undefined,
    tooShort: !typedEnough && source !== 'local',
    retry: () => load(current.page + 1 > 1 && current.items.length ? current.page + 1 : 1),
    loadMore: () => current.hasMore && !current.loading && load(current.page + 1),
  };
}
