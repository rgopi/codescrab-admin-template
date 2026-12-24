import { useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@/utilities/cn';
import { offsets, visibleRange } from './range';

export interface VirtualListProps<T> {
  items: T[];
  /** Height of a row in pixels, or a function that gives the height of each row. */
  rowHeight: number | ((index: number) => number);
  rowKey: (item: T, index: number) => string;
  render: (item: T, index: number, selected: boolean) => ReactNode;
  /** Accessible name of the list. */
  label: string;
  /** Index of the chosen row. Arrow keys, Home, End and Page keys change it. */
  selected?: number;
  onSelect?: (index: number) => void;
  /** Set the height here, such as "h-96". */
  className?: string;
}

/** List of any length that draws only the rows in view, so 100,000 rows scroll smoothly. */
export function VirtualList<T>({ items, rowHeight, rowKey, render, label, selected, onSelect, className }: VirtualListProps<T>) {
  const box = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ top: 0, height: 600 });
  const id = useId();
  const top = useMemo(() => offsets(items.length, rowHeight), [items.length, rowHeight]);
  const [from, to] = visibleRange(items.length, top, view.top, view.height);

  useLayoutEffect(() => {
    const el = box.current!;
    const read = () => setView((v) => (v.top === el.scrollTop && v.height === el.clientHeight ? v : { top: el.scrollTop, height: el.clientHeight }));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [items.length]);

  // Keep the chosen row in view.
  useLayoutEffect(() => {
    const el = box.current!;
    if (selected === undefined || selected < 0 || selected >= items.length) return;
    if (top(selected) < el.scrollTop) el.scrollTop = top(selected);
    else if (top(selected + 1) > el.scrollTop + el.clientHeight) el.scrollTop = top(selected + 1) - el.clientHeight;
  }, [selected, top, items.length]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (!onSelect || !items.length || e.target !== e.currentTarget) return;
    const now = selected ?? -1;
    const page = Math.max(1, to - from - 12);
    const next = { ArrowDown: now + 1, ArrowUp: now - 1, PageDown: now + page, PageUp: now - page, Home: 0, End: items.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    onSelect(Math.min(items.length - 1, Math.max(0, next)));
  };

  const inView = selected !== undefined && selected >= from && selected < to;
  return (
    <div
      ref={box}
      tabIndex={0}
      role={onSelect ? 'listbox' : 'list'}
      aria-label={label}
      aria-activedescendant={onSelect && inView ? `${id}-${selected}` : undefined}
      onScroll={(e) => {
        const { scrollTop, clientHeight } = e.currentTarget;
        setView({ top: scrollTop, height: clientHeight });
      }}
      onKeyDown={onKeyDown}
      className={cn('relative overflow-y-auto outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset', className)}
    >
      <div role="presentation" className="relative w-full" style={{ height: top(items.length) }}>
        {items.slice(from, to).map((item, n) => {
          const i = from + n;
          return (
            <div
              key={rowKey(item, i)}
              id={`${id}-${i}`}
              role={onSelect ? 'option' : 'listitem'}
              aria-selected={onSelect ? i === selected : undefined}
              aria-setsize={items.length}
              aria-posinset={i + 1}
              onClick={onSelect && (() => onSelect(i))}
              className="absolute inset-x-0"
              style={{ top: top(i), height: top(i + 1) - top(i) }}
            >
              {render(item, i, i === selected)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
