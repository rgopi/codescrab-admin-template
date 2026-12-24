import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { Icon } from '@/icons/Icon';
import { useWidth } from '@/plugins/charts/core';
import { cn } from '@/utilities/cn';
import { GRID_COLUMNS, gridRows, moveItemTo, resizeItemTo, settle, type GridItem } from './layout';

export interface DashboardGridProps<T extends GridItem> {
  items: T[];
  onChange: (items: T[]) => void;
  /** Content of one widget. */
  render: (item: T) => ReactNode;
  /** Name used by screen readers, such as the widget title. */
  itemLabel: (item: T) => string;
  /** Show the drag and resize handles. */
  editing?: boolean;
  /** Extra buttons on a widget while editing. */
  itemActions?: (item: T) => ReactNode;
  /** Height of one row in pixels. Default 80. */
  rowHeight?: number;
  /** Space between widgets in pixels. Default 16. */
  gap?: number;
  /** Below this width the widgets stack in one column. Default 760. */
  stackBelow?: number;
  className?: string;
}

interface Drag {
  id: string;
  kind: 'move' | 'resize';
  pointer: number;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
}

/** Widgets on a 12-column grid that people can drag, resize and arrange with the keyboard. */
export function DashboardGrid<T extends GridItem>({ items, onChange, render, itemLabel, editing = false, itemActions, rowHeight = 80, gap = 16, stackBelow = 760, className }: DashboardGridProps<T>) {
  const [ref, width] = useWidth<HTMLDivElement>(1000);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [message, setMessage] = useState('');
  const dragRef = useRef<Drag | null>(null);
  dragRef.current = drag;
  const stacked = width < stackBelow;
  const colStep = (width + gap) / GRID_COLUMNS;
  const rowStep = rowHeight + gap;

  const target = (d: Drag): T[] => {
    const item = items.find((i) => i.id === d.id);
    if (!item) return items;
    const cols = d.dx / colStep;
    const rows = d.dy / rowStep;
    return d.kind === 'move' ? moveItemTo(items, d.id, item.x + cols, item.y + rows) : resizeItemTo(items, d.id, item.w + cols, item.h + rows);
  };
  const view = drag ? target(drag) : settle(items);

  // Escape puts the widget back.
  const dragging = !!drag;
  useEffect(() => {
    if (!dragging) return;
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && setDrag(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dragging]);

  const handle = (item: T, kind: Drag['kind']) => {
    const say = (next: T[]) => {
      const n = next.find((i) => i.id === item.id)!;
      setMessage(kind === 'move' ? `${itemLabel(item)}: column ${n.x + 1}, row ${n.y + 1}.` : `${itemLabel(item)}: ${n.w} columns wide, ${n.h} rows high.`);
    };
    return {
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.focus();
        e.currentTarget.setPointerCapture(e.pointerId);
        setDrag({ id: item.id, kind, pointer: e.pointerId, startX: e.clientX, startY: e.clientY + window.scrollY, dx: 0, dy: 0 });
      },
      onPointerMove: (e: PointerEvent<HTMLElement>) => {
        const d = dragRef.current;
        if (!d || d.pointer !== e.pointerId) return;
        if (e.clientY < 70) window.scrollBy(0, -14);
        else if (e.clientY > window.innerHeight - 50) window.scrollBy(0, 14);
        const sign = getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1;
        setDrag({ ...d, dx: (e.clientX - d.startX) * sign, dy: e.clientY + window.scrollY - d.startY });
      },
      onPointerUp: (e: PointerEvent<HTMLElement>) => {
        const d = dragRef.current;
        if (!d || d.pointer !== e.pointerId) return;
        setDrag(null);
        const next = target(d);
        onChange(next);
        say(next);
      },
      onPointerCancel: () => setDrag(null),
      onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
        const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
        const step = { ArrowLeft: [rtl ? 1 : -1, 0], ArrowRight: [rtl ? -1 : 1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (!step) return;
        e.preventDefault();
        const now = view.find((i) => i.id === item.id)!;
        const next = kind === 'move' ? moveItemTo(view, item.id, now.x + step[0]!, now.y + step[1]!) : resizeItemTo(view, item.id, now.w + step[0]!, now.h + step[1]!);
        onChange(next);
        say(next);
      },
    };
  };

  const rows = gridRows(view);
  const active = drag && view.find((i) => i.id === drag.id);
  const box = (i: GridItem) => ({ insetInlineStart: i.x * colStep, top: i.y * rowStep, width: i.w * colStep - gap, height: i.h * rowStep - gap });
  const order = [...view].sort((a, b) => a.y - b.y || a.x - b.x);

  return (
    <div ref={ref} className={className}>
      <p className="sr-only" role="status">{message}</p>
      <ul className={cn(stacked ? 'grid grid-cols-[minmax(0,1fr)] gap-4' : 'relative', drag && 'select-none')} style={stacked ? undefined : { height: Math.max(1, rows + (editing ? 1 : 0)) * rowStep - gap }}>
        {active && !stacked && <li aria-hidden="true" className="absolute rounded-card border-2 border-dashed border-primary bg-primary-soft" style={box(active)} />}
        {(stacked ? order : view).map((item) => {
          const own = drag?.id === item.id ? items.find((i) => i.id === item.id)! : null;
          const style = stacked
            ? { height: item.h * rowStep - gap }
            : !own || !drag
              ? box(item)
              : drag.kind === 'move'
                ? { ...box(own), insetInlineStart: own.x * colStep + drag.dx, top: own.y * rowStep + drag.dy }
                : { ...box(own), width: Math.max(colStep, own.w * colStep - gap + drag.dx), height: Math.max(rowHeight, own.h * rowStep - gap + drag.dy) };
          return (
            <li key={item.id} data-widget={item.id} className={cn('group/widget min-w-0', !stacked && 'absolute', !stacked && !own && 'transition-[inset-inline-start,top,width,height] duration-200', own && 'z-20 opacity-90 shadow-popover', editing && 'rounded-card ring-1 ring-border-strong')} style={style}>
              <div className={cn('h-full', editing && 'pointer-events-none')}>{render(item)}</div>
              {editing && (
                <>
                  <div className="absolute end-1.5 top-1.5 z-10 flex items-center gap-1 rounded-control border border-border bg-surface-raised p-0.5 shadow-popover">
                    {!stacked && (
                      <button type="button" aria-label={`Move ${itemLabel(item)}. Use the arrow keys.`} title="Drag to move" className="grid size-7 cursor-grab touch-none place-items-center rounded text-fg-muted hover:bg-surface-muted active:cursor-grabbing" {...handle(item, 'move')}>
                        <Icon name="arrows-move" size={16} />
                      </button>
                    )}
                    {itemActions?.(item)}
                  </div>
                  {!stacked && (
                    <button type="button" aria-label={`Resize ${itemLabel(item)}. Use the arrow keys.`} title="Drag to resize" className="absolute end-0 bottom-0 z-10 grid size-7 cursor-nwse-resize touch-none place-items-center rounded-control text-fg-muted hover:text-fg rtl:cursor-nesw-resize" {...handle(item, 'resize')}>
                      <svg viewBox="0 0 10 10" className="size-3 rtl:-scale-x-100" aria-hidden="true">
                        <path d="M9 1 1 9M9 5 5 9" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" />
                      </svg>
                    </button>
                  )}
                </>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
