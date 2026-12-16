import {
  Fragment,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { controlClass, type ControlSize } from '@/components/forms/Input';
import { useFieldControl } from '@/components/forms/Field';
import { Spinner } from '@/components/feedback/Spinner';
import { Portal } from '@/components/overlays/Portal';
import { useDismiss } from '@/hooks/useDismiss';
import { useFloating } from '@/hooks/useFloating';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

export interface Option {
  value: string;
  label: string;
  description?: string;
  group?: string;
  icon?: string;
  disabled?: boolean;
}

const MIN_H: Record<ControlSize, string> = { sm: 'min-h-8 text-sm', md: 'min-h-10 text-sm', lg: 'min-h-12 text-base' };

/** Wraps the part of `text` that matches `query` in <mark>. */
export function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-sm bg-warning/25 text-inherit">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

const matches = (o: Option, q: string) => {
  const s = q.trim().toLowerCase();
  return !s || o.label.toLowerCase().includes(s) || o.value.toLowerCase().includes(s) || !!o.description?.toLowerCase().includes(s);
};

/* ------------------------------------------------------------------ */
/* Shared popover listbox                                              */
/* ------------------------------------------------------------------ */

interface ListProps {
  id: string;
  anchorRef: RefObject<HTMLElement | null>;
  listRef: RefObject<HTMLDivElement | null>;
  open: boolean;
  options: Option[];
  active: number;
  setActive: (i: number) => void;
  onPick: (o: Option) => void;
  isSelected?: (o: Option) => boolean;
  query: string;
  multiple?: boolean;
  loading?: boolean;
  empty?: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  renderOption?: (o: Option, state: { active: boolean; selected: boolean; query: string }) => ReactNode;
}

function ListPopover({ id, anchorRef, listRef, open, options, active, setActive, onPick, isSelected, query, multiple, loading, empty = 'No results', header, footer, renderOption }: ListProps) {
  const pos = useFloating(anchorRef, listRef, open, 'bottom-start');
  const [width, setWidth] = useState<number>();
  useEffect(() => {
    if (open) setWidth(anchorRef.current?.offsetWidth);
  }, [open, anchorRef]);
  useEffect(() => {
    listRef.current?.querySelector(`#${CSS.escape(`${id}-opt-${active}`)}`)?.scrollIntoView({ block: 'nearest' });
  }, [active, id, listRef]);
  if (!open) return null;
  let lastGroup: string | undefined;
  return (
    <Portal>
      <div
        ref={listRef}
        style={{ position: 'fixed', top: pos?.top ?? -9999, left: pos?.left ?? -9999, width, minWidth: 200 }}
        className="z-[80] animate-scale-in overflow-hidden rounded-card border border-border bg-surface-raised shadow-popover"
        onMouseDown={(e) => e.preventDefault()}
      >
        {header}
        <div id={id} role="listbox" aria-multiselectable={multiple || undefined} className="max-h-64 overflow-y-auto p-1">
          {loading ? (
            <div className="flex items-center gap-2 px-3 py-2.5 text-sm text-fg-muted" role="status">
              <Spinner size="sm" /> Searching…
            </div>
          ) : options.length === 0 ? (
            <div className="px-3 py-2.5 text-sm text-fg-muted" role="status">
              {empty}
            </div>
          ) : (
            options.map((o, i) => {
              const sel = !!isSelected?.(o);
              const showGroup = o.group && o.group !== lastGroup;
              lastGroup = o.group;
              return (
                <Fragment key={o.value}>
                  {showGroup && (
                    <div role="presentation" className="px-2.5 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-fg-subtle uppercase">
                      {o.group}
                    </div>
                  )}
                  <div
                    id={`${id}-opt-${i}`}
                    role="option"
                    aria-selected={sel}
                    aria-disabled={o.disabled || undefined}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => !o.disabled && onPick(o)}
                    className={cn(
                      'flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm',
                      i === active && 'bg-surface-muted',
                      o.disabled && 'cursor-not-allowed opacity-50',
                      sel && !multiple && 'font-medium text-link',
                    )}
                  >
                    {multiple && !o.value.startsWith('__create:') && (
                      <span className={cn('grid size-4 shrink-0 place-items-center rounded border', sel ? 'border-primary bg-primary text-on-primary' : 'border-border-strong')}>
                        {sel && <Icon name="check" size={12} strokeWidth={3} />}
                      </span>
                    )}
                    {renderOption ? (
                      renderOption(o, { active: i === active, selected: sel, query })
                    ) : (
                      <>
                        {o.icon && <Icon name={o.icon} size={17} className="shrink-0 text-fg-muted" />}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate">
                            <Highlight text={o.label} query={query} />
                          </span>
                          {o.description && <span className="block truncate text-xs text-fg-muted">{o.description}</span>}
                        </span>
                        {sel && !multiple && <Icon name="check" size={16} className="shrink-0" />}
                      </>
                    )}
                  </div>
                </Fragment>
              );
            })
          )}
        </div>
        {footer}
      </div>
    </Portal>
  );
}

/** Moves the active index over enabled options. */
function nextEnabled(options: Option[], from: number, dir: 1 | -1) {
  if (!options.length) return -1;
  let i = from;
  for (let n = 0; n < options.length; n++) {
    i = (i + dir + options.length) % options.length;
    if (!options[i]!.disabled) return i;
  }
  return -1;
}

function useDebounced<T>(value: T, ms: number) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/* ------------------------------------------------------------------ */
/* Autocomplete                                                        */
/* ------------------------------------------------------------------ */

export interface AutocompleteProps {
  value: string;
  onChange: (text: string) => void;
  /** Called when the user picks an option. */
  onSelect?: (option: Option) => void;
  /** Static options, filtered as the user types. */
  options?: Option[];
  /** Async search; replaces `options`. Called after `debounce` ms. */
  search?: (query: string, signal: AbortSignal) => Promise<Option[]>;
  debounce?: number;
  /** Characters needed before searching. Default 1 (0 shows all on focus). */
  minChars?: number;
  /** Fill the input with the active option while arrowing. Default false. */
  inlineFill?: boolean;
  placeholder?: string;
  size?: ControlSize;
  icon?: string;
  disabled?: boolean;
  invalid?: boolean;
  id?: string;
  className?: string;
  empty?: ReactNode;
  renderOption?: ListProps['renderOption'];
  'aria-label'?: string;
}

/** Search box with suggestions: static or async (debounced, cancellable), keyboard navigation and match highlighting. */
export function Autocomplete({
  value,
  onChange,
  onSelect,
  options = [],
  search,
  debounce = 250,
  minChars = 1,
  placeholder,
  size = 'md',
  icon = 'search',
  disabled,
  invalid,
  id,
  className,
  empty,
  renderOption,
  ...rest
}: AutocompleteProps) {
  const listId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [remote, setRemote] = useState<Option[]>([]);
  const [loading, setLoading] = useState(false);
  const q = useDebounced(value, search ? debounce : 0);
  const enough = value.trim().length >= minChars;

  useEffect(() => {
    if (!search || !open || q.trim().length < minChars) return;
    const ctrl = new AbortController();
    setLoading(true);
    search(q, ctrl.signal)
      .then((r) => {
        if (!ctrl.signal.aborted) setRemote(r);
      })
      .catch(() => {})
      .finally(() => !ctrl.signal.aborted && setLoading(false));
    return () => ctrl.abort();
  }, [q, search, open, minChars]);

  const list = search ? remote : options.filter((o) => matches(o, value));
  useEffect(() => setActive(-1), [value]);
  const refs = useMemo(() => [wrapRef, listRef], []);
  useDismiss(refs, open, () => setOpen(false));
  const a11y = useFieldControl({ id, invalid });
  const { invalid: isInvalid, ...aria } = a11y;
  const show = open && enough;

  const pick = (o: Option) => {
    onChange(o.label);
    onSelect?.(o);
    setOpen(false);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setOpen(true);
      setActive((a) => nextEnabled(list, a < 0 && e.key === 'ArrowUp' ? 0 : a, e.key === 'ArrowDown' ? 1 : -1));
    } else if (e.key === 'Enter' && show && active >= 0 && list[active]) {
      e.preventDefault();
      pick(list[active]!);
    } else if (e.key === 'Escape') {
      if (show) {
        e.stopPropagation();
        setOpen(false);
      } else if (value) onChange('');
    } else if (e.key === 'Home' && show && e.ctrlKey) setActive(nextEnabled(list, -1, 1));
  };

  return (
    <div ref={wrapRef} className={cn('relative', className)}>
      {icon && <Icon name={icon} size={17} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-fg-subtle" />}
      <input
        {...aria}
        type="text"
        role="combobox"
        aria-label={rest['aria-label']}
        aria-autocomplete="list"
        aria-expanded={show}
        aria-controls={listId}
        aria-activedescendant={show && active >= 0 ? `${listId}-opt-${active}` : undefined}
        autoComplete="off"
        disabled={disabled}
        placeholder={placeholder}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onKeyDown={onKeyDown}
        className={cn(controlClass(isInvalid), MIN_H[size], 'px-3', icon && 'ps-9', value && 'pe-9')}
      />
      {value && !disabled && (
        <button
          type="button"
          aria-label="Clear"
          onClick={() => {
            onChange('');
            wrapRef.current?.querySelector('input')?.focus();
          }}
          className="absolute end-2 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded text-fg-subtle hover:bg-surface-muted hover:text-fg"
        >
          <Icon name="close" size={15} />
        </button>
      )}
      <ListPopover
        id={listId}
        anchorRef={wrapRef}
        listRef={listRef}
        open={show}
        options={list}
        active={active}
        setActive={setActive}
        onPick={pick}
        query={value}
        loading={loading && list.length === 0}
        empty={empty}
        renderOption={renderOption}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Multi-select                                                        */
/* ------------------------------------------------------------------ */

export interface MultiSelectProps {
  options: Option[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  /** Type to filter options. Default true. */
  searchable?: boolean;
  /** Show "Select all" and "Clear" in the list. Default true. */
  selectAll?: boolean;
  /** Most items that can be chosen. */
  max?: number;
  /** Let the user add options that are not in the list. */
  creatable?: boolean;
  onCreate?: (label: string) => Option;
  /** After this many chips, show "+N more". Default 3. */
  maxChips?: number;
  /** Keep the list open after a pick. Default true. */
  keepOpen?: boolean;
  size?: ControlSize;
  disabled?: boolean;
  invalid?: boolean;
  id?: string;
  className?: string;
  'aria-label'?: string;
}

/** Select many options, shown as removable chips, with search, groups, select-all, limits and creatable options. */
export function MultiSelect({
  options: optionsProp,
  value,
  onChange,
  placeholder = 'Select…',
  searchable = true,
  selectAll = true,
  max,
  creatable,
  onCreate,
  maxChips = 3,
  keepOpen = true,
  size = 'md',
  disabled,
  invalid,
  id,
  className,
  ...rest
}: MultiSelectProps) {
  const listId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [created, setCreated] = useState<Option[]>([]);
  const all = useMemo(() => [...optionsProp, ...created], [optionsProp, created]);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(-1);
  const full = max !== undefined && value.length >= max;
  const filtered = all.filter((o) => matches(o, query)).map((o) => (full && !value.includes(o.value) ? { ...o, disabled: true } : o));
  const canCreate = creatable && query.trim() && !all.some((o) => o.label.toLowerCase() === query.trim().toLowerCase());
  const list: Option[] = canCreate ? [...filtered, { value: `__create:${query.trim()}`, label: `Add "${query.trim()}"`, icon: 'plus', disabled: full }] : filtered;
  const refs = useMemo(() => [wrapRef, listRef], []);
  useDismiss(refs, open, () => setOpen(false));
  useEffect(() => setActive(list.length ? nextEnabled(list, -1, 1) : -1), [query, open]); // eslint-disable-line react-hooks/exhaustive-deps
  const a11y = useFieldControl({ id, invalid });
  const { invalid: isInvalid, ...aria } = a11y;
  const label = (v: string) => all.find((o) => o.value === v)?.label ?? v;

  const toggle = (o: Option) => {
    if (o.value.startsWith('__create:')) {
      const text = o.value.slice(9);
      const made = onCreate ? onCreate(text) : { value: text, label: text };
      setCreated((c) => [...c, made]);
      onChange([...value, made.value]);
      setQuery('');
    } else onChange(value.includes(o.value) ? value.filter((v) => v !== o.value) : [...value, o.value]);
    if (!keepOpen) setOpen(false);
    inputRef.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) setOpen(true);
      else setActive((a) => nextEnabled(list, a, e.key === 'ArrowDown' ? 1 : -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (!open) setOpen(true);
      else if (list[active] && !list[active]!.disabled) toggle(list[active]!);
    } else if (e.key === ' ' && !query && open && list[active]) {
      e.preventDefault();
      toggle(list[active]!);
    } else if (e.key === 'Backspace' && !query && value.length) {
      onChange(value.slice(0, -1));
    } else if (e.key === 'Escape' && open) {
      e.stopPropagation();
      setOpen(false);
    }
  };

  const enabledVisible = filtered.filter((o) => !o.disabled || value.includes(o.value));
  const allChosen = enabledVisible.length > 0 && enabledVisible.every((o) => value.includes(o.value));
  const header =
    selectAll && !max && filtered.length > 1 ? (
      <div className="flex items-center justify-between border-b border-border px-3 py-2 text-xs">
        <span className="text-fg-muted">{value.length} selected</span>
        <span className="flex gap-3">
          <button
            type="button"
            className="font-medium text-link hover:text-link-hover"
            onClick={() => onChange(allChosen ? value.filter((v) => !enabledVisible.some((o) => o.value === v)) : [...new Set([...value, ...enabledVisible.map((o) => o.value)])])}
          >
            {allChosen ? 'Deselect' : 'Select'} {query ? 'matching' : 'all'}
          </button>
          {value.length > 0 && (
            <button type="button" className="font-medium text-fg-muted hover:text-fg" onClick={() => onChange([])}>
              Clear
            </button>
          )}
        </span>
      </div>
    ) : max ? (
      <div className="border-b border-border px-3 py-2 text-xs text-fg-muted">
        {value.length} of {max} selected
      </div>
    ) : undefined;

  const shown = value.slice(0, maxChips);
  return (
    <div
      ref={wrapRef}
      onClick={() => {
        if (disabled) return;
        setOpen(true);
        inputRef.current?.focus();
      }}
      className={cn(
        controlClass(isInvalid),
        MIN_H[size],
        'flex cursor-text flex-wrap items-center gap-1 py-1 ps-1.5 pe-8 relative focus-within:ring-3',
        isInvalid ? 'focus-within:border-danger focus-within:ring-danger/20' : 'focus-within:border-primary focus-within:ring-ring/20',
        disabled && 'pointer-events-none bg-surface-muted opacity-60',
        className,
      )}
    >
      {shown.map((v) => (
        <span key={v} className="inline-flex max-w-full items-center gap-1 rounded-md bg-primary-soft py-0.5 ps-2 pe-1 text-xs font-medium text-primary-soft-fg">
          <span className="truncate">{label(v)}</span>
          <button
            type="button"
            aria-label={`Remove ${label(v)}`}
            tabIndex={-1}
            onClick={(e) => {
              e.stopPropagation();
              onChange(value.filter((x) => x !== v));
            }}
            className="grid size-4 place-items-center rounded hover:bg-primary/15"
          >
            <Icon name="close" size={12} />
          </button>
        </span>
      ))}
      {value.length > maxChips && <span className="rounded-md bg-surface-muted px-2 py-0.5 text-xs font-medium text-fg-muted">+{value.length - maxChips} more</span>}
      <input
        ref={inputRef}
        {...aria}
        role="combobox"
        aria-label={rest['aria-label']}
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && active >= 0 ? `${listId}-opt-${active}` : undefined}
        aria-description={value.length ? `${value.length} selected: ${value.map(label).join(', ')}` : undefined}
        readOnly={!searchable}
        disabled={disabled}
        value={query}
        placeholder={value.length ? '' : placeholder}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        className="h-7 min-w-16 flex-1 bg-transparent px-1.5 outline-none placeholder:text-fg-subtle read-only:cursor-pointer"
      />
      <Icon name="chevron-down" size={16} className={cn('pointer-events-none absolute end-2.5 text-fg-subtle transition-transform', open && 'rotate-180')} />
      <ListPopover
        id={listId}
        anchorRef={wrapRef}
        listRef={listRef}
        open={open}
        options={list}
        active={active}
        setActive={setActive}
        onPick={toggle}
        isSelected={(o) => value.includes(o.value)}
        query={query}
        multiple
        header={header}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tag input                                                           */
/* ------------------------------------------------------------------ */

export interface TagInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
  /** Keys that turn the typed text into a tag. Default Enter and comma. */
  separators?: string[];
  /** Return an error message to refuse a tag. */
  validate?: (tag: string) => string | null;
  max?: number;
  allowDuplicates?: boolean;
  /** Suggestions shown while typing. */
  suggestions?: string[];
  /** Lower-case or otherwise clean each tag before adding. */
  transform?: (tag: string) => string;
  placeholder?: string;
  size?: ControlSize;
  disabled?: boolean;
  invalid?: boolean;
  id?: string;
  className?: string;
  'aria-label'?: string;
}

/** Free-text tags: Enter or comma adds, Backspace removes, paste splits lists, with validation, limits and suggestions. */
export function TagInput({
  value,
  onChange,
  separators = ['Enter', ','],
  validate,
  max,
  allowDuplicates = false,
  suggestions = [],
  transform = (t) => t.trim(),
  placeholder = 'Add a tag…',
  size = 'md',
  disabled,
  invalid,
  id,
  className,
  ...rest
}: TagInputProps) {
  const listId = useId();
  const errorId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState(-1);
  const [focused, setFocused] = useState(false);
  const full = max !== undefined && value.length >= max;
  const sugg: Option[] = suggestions
    .filter((s) => (allowDuplicates || !value.includes(s)) && text.trim() && s.toLowerCase().includes(text.trim().toLowerCase()))
    .slice(0, 8)
    .map((s) => ({ value: s, label: s }));
  const open = focused && sugg.length > 0 && !full;
  const refs = useMemo(() => [wrapRef, listRef], []);
  useDismiss(refs, open, () => setFocused(false));
  useEffect(() => setActive(-1), [text]);
  const a11y = useFieldControl({ id, invalid: invalid || !!error, 'aria-describedby': error ? errorId : undefined });
  const { invalid: isInvalid, ...aria } = a11y;

  /** Adds tags; a refused tag stays in the input so it can be corrected. */
  const add = (raw: string[], rest = '') => {
    const next = [...value];
    let refused = '';
    for (const r of raw) {
      const t = transform(r);
      if (!t) continue;
      if (max !== undefined && next.length >= max) {
        setError(`You can add up to ${max} tags.`);
        break;
      }
      if (!allowDuplicates && next.some((x) => x.toLowerCase() === t.toLowerCase())) {
        setError(`"${t}" is already added.`);
        continue;
      }
      const err = validate?.(t);
      if (err) {
        setError(err);
        refused = t;
        continue;
      }
      next.push(t);
      if (!refused) setError(null);
    }
    if (next.length !== value.length) onChange(next);
    setText(refused || rest);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      setActive((a) => nextEnabled(sugg, a, e.key === 'ArrowDown' ? 1 : -1));
      return;
    }
    if (separators.includes(e.key)) {
      if (e.key === 'Enter' && open && active >= 0) {
        e.preventDefault();
        add([sugg[active]!.value]);
        return;
      }
      if (text.trim()) {
        e.preventDefault();
        add([text]);
      } else if (e.key !== 'Enter') e.preventDefault();
    } else if (e.key === 'Backspace' && !text && value.length) {
      onChange(value.slice(0, -1));
      setError(null);
    } else if (e.key === 'Escape' && open) {
      e.stopPropagation();
      setFocused(false);
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const data = e.clipboardData.getData('text');
    if (/[,\n;\t]/.test(data)) {
      e.preventDefault();
      add(data.split(/[,\n;\t]+/));
    }
  };

  return (
    <div className={className}>
      <div
        ref={wrapRef}
        onClick={() => inputRef.current?.focus()}
        className={cn(
          controlClass(isInvalid),
          MIN_H[size],
          'flex cursor-text flex-wrap items-center gap-1 px-1.5 py-1 focus-within:ring-3',
          isInvalid ? 'focus-within:border-danger focus-within:ring-danger/20' : 'focus-within:border-primary focus-within:ring-ring/20',
          disabled && 'pointer-events-none bg-surface-muted opacity-60',
        )}
      >
        {value.map((t, i) => (
          <span key={`${t}-${i}`} className="inline-flex max-w-full items-center gap-1 rounded-md border border-border bg-surface-muted py-0.5 ps-2 pe-1 text-xs font-medium text-fg">
            <span className="truncate">{t}</span>
            <button
              type="button"
              aria-label={`Remove ${t}`}
              onClick={(e) => {
                e.stopPropagation();
                onChange(value.filter((_, j) => j !== i));
                setError(null);
              }}
              className="grid size-4 place-items-center rounded text-fg-muted hover:bg-border hover:text-fg"
            >
              <Icon name="close" size={12} />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          {...aria}
          role={suggestions.length ? 'combobox' : undefined}
          aria-label={rest['aria-label']}
          aria-expanded={suggestions.length ? open : undefined}
          aria-controls={suggestions.length ? listId : undefined}
          aria-autocomplete={suggestions.length ? 'list' : undefined}
          aria-activedescendant={open && active >= 0 ? `${listId}-opt-${active}` : undefined}
          disabled={disabled || full}
          value={text}
          placeholder={full ? `Limit of ${max} reached` : value.length ? '' : placeholder}
          onChange={(e) => {
            // Mobile keyboards and IMEs often send no key events, so split on separator characters here too.
            const chars = separators.filter((k) => k.length === 1);
            const v = e.target.value;
            if (chars.some((c) => v.includes(c))) {
              const parts = v.split(new RegExp(`[${chars.map((c) => c.replace(/[\]\\^-]/g, '\\$&')).join('')}]`));
              const rest = parts.pop() ?? '';
              add(parts, rest);
              return;
            }
            setText(v);
            setError(null);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => text.trim() && !open && add([text])}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          className="h-7 min-w-24 flex-1 bg-transparent px-1.5 outline-none placeholder:text-fg-subtle disabled:cursor-not-allowed"
        />
      </div>
      <div className="mt-1 flex justify-between gap-3 text-xs">
        <span id={errorId} role="alert" className="text-danger">
          {error}
        </span>
        {max !== undefined && (
          <span className="shrink-0 text-fg-subtle">
            {value.length}/{max}
          </span>
        )}
      </div>
      <ListPopover id={listId} anchorRef={wrapRef} listRef={listRef} open={open} options={sugg} active={active} setActive={setActive} onPick={(o) => add([o.value])} query={text} />
    </div>
  );
}
