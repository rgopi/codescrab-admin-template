import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Spinner } from '@/components/feedback/Spinner';
import { useFieldControl } from '@/components/forms/Field';
import { controlClass, type ControlSize } from '@/components/forms/Input';
import { Portal } from '@/components/overlays/Portal';
import { useDismiss } from '@/hooks/useDismiss';
import { useFloating } from '@/hooks/useFloating';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { createApiProvider, type ApiConfig } from './providers';
import { matchRange } from './searchMatch';
import type { DataSource, OptionRecord, OptionValue, SearchMode, SearchProvider } from './types';
import { useSearchResults } from './useSearchResults';

export interface SearchSelectOptionState {
  query: string;
  active: boolean;
  selected: boolean;
  /** The label with the matching part wrapped in <mark>. */
  label: ReactNode;
}

export interface SearchSelectProps<T extends OptionRecord = OptionRecord> {
  /** Where options come from. Default: 'local' with `options` only, 'remote' with `api` only, 'hybrid' with both. */
  dataSource?: DataSource;
  /** Records searched in the browser (local and hybrid). */
  options?: T[];
  /** Server search: an endpoint config, or your own provider function. */
  api?: ApiConfig | SearchProvider<T>;
  /** Record field used as the value. Default 'id'. */
  valueField?: string;
  /** Record field shown and searched. Default 'name'. */
  labelField?: string;
  /** Second line under each option: a field name or a function. */
  descriptionField?: string | ((record: T) => string | undefined);

  /** How the search text must match the label. Default 'contains'. */
  searchMode?: SearchMode;
  /** Default false. */
  caseSensitive?: boolean;
  /** Characters needed before searching. Default 0 for local, 1 for remote and hybrid. */
  minSearchLength?: number;
  /** Wait after typing before a server request, in ms. Default 300. */
  debounce?: number;
  /** Server page size; more pages load on scroll. Default 20. */
  pageSize?: number;
  /** Most local matches drawn at once (large lists). Default 100. */
  maxLocalResults?: number;

  multiple?: boolean;
  /** Selected value (single) or values (multiple). Controlled when set. */
  value?: OptionValue | OptionValue[] | null;
  defaultValue?: OptionValue | OptionValue[] | null;
  /** Called with the new value and the selected record(s). */
  onChange?: (value: OptionValue | OptionValue[] | null, selected: T | T[] | null) => void;
  /** Records for values already selected but not in `options` (for example loaded from the server). */
  selectedOptions?: T[];
  /** Tags shown before "+N more" in multiple mode. Default 4. */
  maxTags?: number;

  clearable?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  placeholder?: string;
  searchPlaceholder?: string;
  loadingText?: string;
  emptyText?: string;
  renderOption?: (record: T, state: SearchSelectOptionState) => ReactNode;
  size?: ControlSize;
  id?: string;
  name?: string;
  className?: string;
  'aria-label'?: string;
}

const MIN_H: Record<ControlSize, string> = { sm: 'min-h-8 text-sm', md: 'min-h-10 text-sm', lg: 'min-h-12 text-base' };

function Marked({ text, range }: { text: string; range: [number, number] | null }) {
  if (!range || range[0] === range[1]) return <>{text}</>;
  return (
    <>
      {text.slice(0, range[0])}
      <mark className="rounded-sm bg-warning/25 text-inherit">{text.slice(range[0], range[1])}</mark>
      {text.slice(range[1])}
    </>
  );
}

/** Keeps a provider stable while the endpoint settings stay the same, so a new `api` object on every render does not refetch. */
function useProvider<T extends OptionRecord>(api: SearchSelectProps<T>['api']): SearchProvider<T> | undefined {
  const latest = useRef(api);
  latest.current = api;
  const isFn = typeof api === 'function';
  const key = api && !isFn ? JSON.stringify({ u: api.url, m: api.method, p: api.params, e: api.extraParams, c: api.credentials }) : isFn ? 'fn' : '';
  return useMemo(() => {
    if (!key) return undefined;
    if (key === 'fn') return (req, signal) => (latest.current as SearchProvider<T>)(req, signal);
    const cfg = latest.current as ApiConfig;
    return createApiProvider({
      ...cfg,
      headers: () => {
        const h = (latest.current as ApiConfig).headers;
        return typeof h === 'function' ? h() : (h ?? {});
      },
      fetcher: (input, init) => ((latest.current as ApiConfig).fetcher ?? fetch)(input, init),
    }) as SearchProvider<T>;
  }, [key]);
}

/**
 * Searchable dropdown for local records, a server API, or both (hybrid).
 * Starts-with, contains or ends-with matching; debounced, cancellable and
 * paginated server search; single or multiple selection; keyboard support.
 */
export function SearchSelect<T extends OptionRecord = OptionRecord>({
  dataSource,
  options = [],
  api,
  valueField = 'id',
  labelField = 'name',
  descriptionField,
  searchMode = 'contains',
  caseSensitive = false,
  minSearchLength,
  debounce = 300,
  pageSize = 20,
  maxLocalResults = 100,
  multiple = false,
  value: valueProp,
  defaultValue = null,
  onChange,
  selectedOptions,
  maxTags = 4,
  clearable = true,
  disabled,
  invalid,
  placeholder = 'Search and select…',
  searchPlaceholder = 'Type to search…',
  loadingText = 'Searching…',
  emptyText = 'No results found',
  renderOption,
  size = 'md',
  id,
  name,
  className,
  ...rest
}: SearchSelectProps<T>) {
  const source: DataSource = dataSource ?? (api && options.length ? 'hybrid' : api ? 'remote' : 'local');
  const minLen = minSearchLength ?? (source === 'local' ? 0 : 1);
  const provider = useProvider(api);

  const listId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(-1);

  const getValue = useCallback((r: T) => String(r[valueField] ?? ''), [valueField]);
  const getLabel = useCallback((r: T) => String(r[labelField] ?? ''), [labelField]);
  const getDesc = (r: T) => (typeof descriptionField === 'function' ? descriptionField(r) : descriptionField ? (r[descriptionField] as string | undefined) : undefined);

  // Selection (controlled or not). Values are compared as strings so 1 and '1' match.
  const [inner, setInner] = useState(defaultValue);
  const value = valueProp === undefined ? inner : valueProp;
  const selectedKeys = (value === null || value === undefined ? [] : Array.isArray(value) ? value : [value]).map(String);
  const known = useRef(new Map<string, T>());
  for (const r of [...(selectedOptions ?? []), ...options]) if (!known.current.has(getValue(r))) known.current.set(getValue(r), r);
  const recordOf = (k: string) => known.current.get(k);
  const labelOf = (k: string) => {
    const r = recordOf(k);
    return r ? getLabel(r) : k;
  };

  const results = useSearchResults<T>({
    source,
    options,
    provider,
    query,
    enabled: open,
    searchMode,
    caseSensitive,
    minSearchLength: minLen,
    debounce,
    pageSize,
    maxLocalResults,
    getLabel,
    getValue,
  });
  const items = results.items;

  const pos = useFloating(wrapRef, popRef, open, 'bottom-start');
  const [width, setWidth] = useState<number>();
  const refs = useMemo(() => [wrapRef, popRef], []);
  useDismiss(refs, open, () => setOpen(false), { escape: false });

  useEffect(() => {
    if (!open) return;
    setWidth(wrapRef.current?.offsetWidth);
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);
  useEffect(() => setActive(items.length ? 0 : -1), [query, items.length === 0]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    listRef.current?.querySelector(`#${CSS.escape(`${listId}-opt-${active}`)}`)?.scrollIntoView({ block: 'nearest' });
  }, [active, listId]);

  const close = (focusTrigger = true) => {
    setOpen(false);
    setQuery('');
    if (focusTrigger) requestAnimationFrame(() => triggerRef.current?.focus());
  };

  const emit = (keys: string[]) => {
    const toValue = (k: string): OptionValue => {
      const r = recordOf(k);
      const v = r?.[valueField];
      return typeof v === 'number' || typeof v === 'string' ? v : k;
    };
    if (multiple) {
      const vals = keys.map(toValue);
      if (valueProp === undefined) setInner(vals);
      onChange?.(vals, keys.map(recordOf).filter((r): r is T => !!r));
    } else {
      const v = keys[0] === undefined ? null : toValue(keys[0]);
      if (valueProp === undefined) setInner(v);
      onChange?.(v, keys[0] === undefined ? null : (recordOf(keys[0]) ?? null));
    }
  };

  const pick = (r: T) => {
    const k = getValue(r);
    known.current.set(k, r);
    if (multiple) {
      emit(selectedKeys.includes(k) ? selectedKeys.filter((x) => x !== k) : [...selectedKeys, k]);
      inputRef.current?.focus();
    } else {
      emit([k]);
      close();
    }
  };

  const onListScroll = () => {
    const el = listRef.current;
    if (el && el.scrollTop + el.clientHeight >= el.scrollHeight - 48) results.loadMore();
  };

  const onSearchKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!items.length) return;
      const next = e.key === 'ArrowDown' ? Math.min(items.length - 1, active + 1) : Math.max(0, active - 1);
      setActive(next);
      if (e.key === 'ArrowDown' && next >= items.length - 3) results.loadMore();
    } else if (e.key === 'Home' && items.length) {
      e.preventDefault();
      setActive(0);
    } else if (e.key === 'End' && items.length) {
      e.preventDefault();
      setActive(items.length - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (items[active]) pick(items[active]!);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === 'Tab') {
      close(false);
    } else if (e.key === 'Backspace' && multiple && !query && selectedKeys.length) {
      emit(selectedKeys.slice(0, -1));
    }
  };

  const onTriggerKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setOpen(true);
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      if (clearable && selectedKeys.length) {
        e.preventDefault();
        emit([]);
      }
    } else if (!open && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && e.key !== ' ') {
      // Typing on the closed control starts a search with that character.
      setQuery(e.key);
      setOpen(true);
    }
  };

  const { invalid: isInvalid, ...aria } = useFieldControl({ id, invalid });
  const hasValue = selectedKeys.length > 0;
  const shownTags = multiple ? selectedKeys.slice(0, maxTags) : [];

  // Status text for the list area and screen readers.
  let status: ReactNode = null;
  if (results.error && !items.length) status = null;
  else if (results.tooShort && !items.length) status = minLen > 1 ? `Type at least ${minLen} characters to search.` : 'Type to search.';
  else if (results.loading && !items.length) status = loadingText;
  else if (!items.length) status = emptyText;
  const count =
    source === 'remote' && results.total !== undefined
      ? `${items.length} of ${results.total}`
      : source === 'local' && results.localTotal > items.length
        ? `${items.length} of ${results.localTotal}`
        : `${items.length}`;

  return (
    <div
      ref={wrapRef}
      className={cn(
        controlClass(isInvalid),
        MIN_H[size],
        'relative flex flex-wrap items-center gap-1 py-1 ps-1.5 pe-14',
        open && (isInvalid ? 'border-danger ring-3 ring-danger/20' : 'border-primary ring-3 ring-ring/20'),
        disabled && 'pointer-events-none bg-surface-muted opacity-60',
        className,
      )}
      onClick={(e) => {
        if (!disabled && e.target === e.currentTarget) setOpen(true);
      }}
    >
      {name && <input type="hidden" name={name} value={selectedKeys.join(',')} />}
      {shownTags.map((k) => (
        <span key={k} className="inline-flex max-w-full items-center gap-1 rounded-md bg-primary-soft py-0.5 ps-2 pe-1 text-xs font-medium text-primary-soft-fg">
          <span className="truncate">{labelOf(k)}</span>
          <button type="button" aria-label={`Remove ${labelOf(k)}`} onClick={() => emit(selectedKeys.filter((x) => x !== k))} className="grid size-4 place-items-center rounded hover:bg-primary/15">
            <Icon name="close" size={12} />
          </button>
        </span>
      ))}
      {multiple && selectedKeys.length > maxTags && <span className="rounded-md bg-surface-muted px-2 py-0.5 text-xs font-medium text-fg-muted">+{selectedKeys.length - maxTags} more</span>}
      <button
        ref={triggerRef}
        type="button"
        {...aria}
        aria-label={rest['aria-label']}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-description={hasValue ? `Selected: ${selectedKeys.map(labelOf).join(', ')}` : undefined}
        disabled={disabled}
        onClick={() => (open ? close(false) : setOpen(true))}
        onKeyDown={onTriggerKey}
        className="h-7 min-w-16 flex-1 truncate rounded px-1.5 text-start outline-none"
      >
        {!multiple && hasValue ? <span className="text-fg">{labelOf(selectedKeys[0]!)}</span> : multiple && hasValue ? <span className="sr-only">{selectedKeys.length} selected</span> : <span className="text-fg-subtle">{placeholder}</span>}
      </button>
      {clearable && hasValue && !disabled && (
        <button
          type="button"
          aria-label="Clear selection"
          onClick={() => {
            emit([]);
            triggerRef.current?.focus();
          }}
          className="absolute end-8 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded text-fg-subtle hover:bg-surface-muted hover:text-fg"
        >
          <Icon name="close" size={15} />
        </button>
      )}
      <Icon name="chevron-down" size={16} className={cn('pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2 text-fg-subtle transition-transform', open && 'rotate-180')} />

      {open && (
        <Portal>
          <div
            ref={popRef}
            style={{ position: 'fixed', top: pos?.top ?? -9999, left: pos?.left ?? -9999, width, minWidth: 240 }}
            className="z-[80] overflow-hidden rounded-card border border-border bg-surface-raised shadow-popover"
          >
            <div className="relative border-b border-border p-2">
              <Icon name="search" size={16} className="pointer-events-none absolute start-4.5 top-1/2 -translate-y-1/2 text-fg-subtle" />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-label={`Search ${rest['aria-label'] ?? 'options'}`}
                aria-autocomplete="list"
                aria-expanded="true"
                aria-controls={listId}
                aria-activedescendant={active >= 0 && items[active] ? `${listId}-opt-${active}` : undefined}
                autoComplete="off"
                spellCheck={false}
                value={query}
                placeholder={searchPlaceholder}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onSearchKey}
                className="h-9 w-full rounded-control border border-border bg-surface ps-8 pe-8 text-sm text-fg outline-none placeholder:text-fg-subtle focus:border-primary"
              />
              {(results.loading || results.loadingMore) && <Spinner size="xs" className="absolute end-4.5 top-1/2 -translate-y-1/2" label={loadingText} />}
            </div>

            <div ref={listRef} id={listId} role="listbox" aria-multiselectable={multiple || undefined} aria-busy={results.loading || undefined} onScroll={onListScroll} className="max-h-64 overflow-y-auto p-1">
              {items.map((r, i) => {
                const k = getValue(r);
                const label = getLabel(r);
                const sel = selectedKeys.includes(k);
                const desc = getDesc(r);
                const marked = <Marked text={label} range={matchRange(label, query, { mode: searchMode, caseSensitive })} />;
                return (
                  <div key={k}>
                    {i === results.remoteStart && (
                      <div role="presentation" className="px-2.5 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-fg-subtle uppercase">
                        More from the server
                      </div>
                    )}
                    <div
                      id={`${listId}-opt-${i}`}
                      role="option"
                      aria-selected={sel}
                      onMouseEnter={() => setActive(i)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => pick(r)}
                      className={cn('flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm', i === active && 'bg-surface-muted', sel && !multiple && 'font-medium text-link')}
                    >
                      {multiple && (
                        <span className={cn('grid size-4 shrink-0 place-items-center rounded border', sel ? 'border-primary bg-primary text-on-primary' : 'border-border-strong')}>
                          {sel && <Icon name="check" size={12} strokeWidth={3} />}
                        </span>
                      )}
                      {renderOption ? (
                        renderOption(r, { query, active: i === active, selected: sel, label: marked })
                      ) : (
                        <span className="min-w-0 flex-1">
                          <span className="block truncate">{marked}</span>
                          {desc && <span className="block truncate text-xs text-fg-muted">{desc}</span>}
                        </span>
                      )}
                      {sel && !multiple && <Icon name="check" size={16} className="shrink-0" />}
                    </div>
                  </div>
                );
              })}

              {status && (
                <div className="flex items-center gap-2 px-3 py-2.5 text-sm text-fg-muted">
                  {results.loading && <Spinner size="sm" label={loadingText} />}
                  {status}
                </div>
              )}
              {results.loading && items.length > 0 && (
                <div className="flex items-center gap-2 px-3 py-2 text-xs text-fg-muted">
                  <Spinner size="xs" label={loadingText} /> {source === 'hybrid' ? 'Searching the server…' : loadingText}
                </div>
              )}
              {results.loadingMore && (
                <div className="flex items-center gap-2 px-3 py-2 text-xs text-fg-muted">
                  <Spinner size="xs" label="Loading more" /> Loading more…
                </div>
              )}
              {results.error && (
                <div className="m-1 flex items-start gap-2 rounded-md bg-danger-soft px-3 py-2.5 text-sm text-danger-soft-fg" role="alert">
                  <Icon name="alert-circle" size={16} className="mt-0.5 shrink-0" />
                  <span className="min-w-0 flex-1">{results.error}</span>
                  <button type="button" onClick={results.retry} className="shrink-0 font-medium underline underline-offset-2 hover:no-underline">
                    Retry
                  </button>
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="flex items-center justify-between gap-2 border-t border-border px-3 py-1.5 text-xs text-fg-muted">
                <span aria-live="polite">{count} results</span>
                {source === 'local' && results.localTotal > items.length ? <span>Keep typing to narrow</span> : results.hasMore ? <span>Scroll for more</span> : multiple && selectedKeys.length ? <span>{selectedKeys.length} selected</span> : null}
              </div>
            )}
            <span className="sr-only" role="status">
              {status ?? ''}
            </span>
          </div>
        </Portal>
      )}
    </div>
  );
}
