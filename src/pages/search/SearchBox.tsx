import { useId, useRef, useState } from 'react';
import { Icon } from '@/icons/Icon';
import { useDismiss } from '@/hooks/useDismiss';
import { cn } from '@/utilities/cn';
import { suggest } from './search';

/** Search field with title suggestions: type, use the arrow keys, press Enter. */
export function SearchBox({ value, onChange, onSearch, size = 'md', autoFocus }: { value: string; onChange: (v: string) => void; onSearch: (q: string) => void; size?: 'md' | 'lg'; autoFocus?: boolean }) {
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(-1);
  const box = useRef<HTMLFormElement>(null);
  const refs = useRef([box]).current;
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const items = open ? suggest(value) : [];
  useDismiss(refs, open, () => setOpen(false));

  const go = (q: string) => {
    setOpen(false);
    setAt(-1);
    if (!q.trim()) return input.current?.focus();
    onChange(q.trim());
    onSearch(q.trim());
  };
  return (
    <form ref={box} role="search" className="relative w-full" onSubmit={(e) => { e.preventDefault(); go(items[at] ?? value); }}>
      <div className={cn('flex items-center gap-2 border border-border-strong bg-surface ps-4 pe-1.5 shadow-card focus-within:border-primary focus-within:ring-3 focus-within:ring-ring/30', size === 'lg' ? 'h-14 rounded-full' : 'h-11 rounded-control')}>
        <Icon name="search" size={18} className="shrink-0 text-fg-subtle" />
        <input
          ref={input}
          type="text"
          role="combobox"
          aria-label="Search the demo index"
          aria-expanded={items.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={items[at] ? `${listId}-${at}` : undefined}
          autoComplete="off"
          enterKeyHint="search"
          // The search home page has one purpose, so the field takes focus there.
          autoFocus={autoFocus}
          placeholder="Search guides, news, images and videos"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setAt(-1);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') return setOpen(false);
            if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
            e.preventDefault();
            setOpen(true);
            const n = suggest(value).length;
            if (n) setAt((i) => (e.key === 'ArrowDown' ? (i + 1) % n : i <= 0 ? n - 1 : i - 1));
          }}
          className="h-full min-w-0 flex-1 bg-transparent text-fg outline-none placeholder:text-fg-subtle"
        />
        {value && (
          <button type="button" aria-label="Clear search" onClick={() => { onChange(''); setOpen(false); input.current?.focus(); }} className="grid size-8 shrink-0 place-items-center rounded-full text-fg-subtle hover:bg-surface-muted hover:text-fg">
            <Icon name="close" size={16} />
          </button>
        )}
        <button type="submit" className={cn('shrink-0 bg-primary px-4 text-sm font-medium text-on-primary hover:brightness-110', size === 'lg' ? 'h-11 rounded-full sm:px-6' : 'h-8 rounded-md')}>
          Search
        </button>
      </div>
      <ul id={listId} role="listbox" aria-label="Suggestions" hidden={!items.length} className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-card border border-border bg-surface-raised py-1 text-start shadow-popover">
        {items.map((s, i) => (
          <li key={s} id={`${listId}-${i}`} role="option" aria-selected={i === at} onPointerDown={(e) => e.preventDefault()} onClick={() => go(s)} className={cn('flex cursor-pointer items-center gap-3 px-4 py-2 text-sm text-fg', i === at ? 'bg-primary-soft' : 'hover:bg-surface-muted')}>
            <Icon name="search" size={14} className="text-fg-subtle" />
            {s}
          </li>
        ))}
      </ul>
    </form>
  );
}
