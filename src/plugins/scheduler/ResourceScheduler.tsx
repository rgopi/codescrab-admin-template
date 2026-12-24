import { Fragment, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { cn } from '@/utilities/cn';
import { softStatic } from '@/utilities/tones';
import { conflictsWith, dayScale, hourScale, type Resource, type ScheduleItem } from './schedule';

export interface ResourceSchedulerProps {
  resources: Resource[];
  items: ScheduleItem[];
  /** First day to show. */
  date: Date;
  /** "day" shows hours; "days" shows one column for each day. Default "day". */
  view?: 'day' | 'days';
  /** Columns in the "days" view. Default 14. */
  days?: number;
  /** Opening and closing hour in the "day" view. Default [8, 20]. */
  hours?: [number, number];
  /** Smallest step in the "day" view. Default 30. */
  stepMinutes?: number;
  /** Called after a move or resize. Leave out for a read-only board. */
  onItemChange?: (item: ScheduleItem) => void;
  onItemClick?: (item: ScheduleItem) => void;
  /** Click on free time. */
  onSlotClick?: (resource: Resource, start: Date) => void;
  /** Allow two items on one resource at the same time. Default false. */
  allowOverlap?: boolean;
  /** Told when a move was refused. */
  onConflict?: (item: ScheduleItem, others: ScheduleItem[]) => void;
  /** Heading of the first column. Default "Resource". */
  resourceLabel?: string;
  /** Narrowest column in pixels. */
  columnWidth?: number;
  className?: string;
}

const ROW = 60;
const clock = (d: Date) => d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
const dayText = (d: Date) => d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

interface Drag {
  item: ScheduleItem;
  kind: 'move' | 'resize';
  x: number;
  y: number;
  steps: number;
  rows: number;
  moved: boolean;
}

/** Rooms, staff or doctors down the side, time across. Drag items to another time or row, or use the arrow keys. */
export function ResourceScheduler({ resources, items, date, view = 'day', days = 14, hours = [8, 20], stepMinutes = 30, onItemChange, onItemClick, onSlotClick, allowOverlap = false, onConflict, resourceLabel = 'Resource', columnWidth, className }: ResourceSchedulerProps) {
  const [open, close] = hours;
  const scale = useMemo(() => (view === 'day' ? hourScale(date, [open, close], stepMinutes) : dayScale(date, days)), [view, date, open, close, stepMinutes, days]);
  const [drag, setDragState] = useState<Drag | null>(null);
  const [message, setMessage] = useState('');
  const dragRef = useRef<Drag | null>(null);
  const setDrag = (d: Drag | null) => {
    dragRef.current = d;
    setDragState(d);
  };
  const clicked = useRef(false);
  // Groups keep the order in which they first appear.
  const rows = useMemo(() => {
    const groups = [...new Set(resources.map((r) => r.group ?? ''))];
    return groups.flatMap((g) => resources.filter((r) => (r.group ?? '') === g));
  }, [resources]);
  const minWidth = scale.columns.length * (columnWidth ?? (view === 'day' ? 84 : 68));

  const apply = (item: ScheduleItem, kind: Drag['kind'], steps: number, rowSteps: number): ScheduleItem => {
    if (kind === 'resize') {
      const end = scale.shift(item.end, steps);
      const least = scale.shift(item.start, 1);
      return { ...item, end: end < least ? least : end };
    }
    const row = Math.min(rows.length - 1, Math.max(0, rows.findIndex((r) => r.id === item.resourceId) + rowSteps));
    return { ...item, resourceId: rows[row]!.id, start: scale.shift(item.start, steps), end: scale.shift(item.end, steps) };
  };
  /** Saves a change unless it runs outside the board or into another item. */
  const commit = (next: ScheduleItem, before: ScheduleItem) => {
    if (!onItemChange || (+next.start === +before.start && +next.end === +before.end && next.resourceId === before.resourceId)) return;
    if (view === 'day' && (scale.at(next.start) < 0 || scale.at(next.end) > 1.0001)) return setMessage('That time is outside the opening hours.');
    const others = conflictsWith(items, next);
    if (others.length && !allowOverlap) {
      setMessage(`${rows.find((r) => r.id === next.resourceId)?.name} is already booked for ${others[0]!.title}.`);
      onConflict?.(next, others);
      return;
    }
    onItemChange(next);
    setMessage(`${next.title}: ${rows.find((r) => r.id === next.resourceId)?.name}, ${view === 'day' ? `${clock(next.start)} to ${clock(next.end)}` : `${dayText(next.start)} to ${dayText(next.end)}`}.`);
  };

  const active = !!drag;
  useEffect(() => {
    if (!active) return;
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && setDrag(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);

  const start = (item: ScheduleItem, kind: Drag['kind']) => (e: PointerEvent<HTMLElement>) => {
    clicked.current = false;
    if (e.button !== 0 || item.locked || !onItemChange) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ item, kind, x: e.clientX, y: e.clientY, steps: 0, rows: 0, moved: false });
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const track = e.currentTarget.closest<HTMLElement>('[data-track]')!;
    const sign = getComputedStyle(track).direction === 'rtl' ? -1 : 1;
    const steps = Math.round(((e.clientX - d.x) * sign) / (track.clientWidth / scale.steps));
    const rowSteps = d.kind === 'move' ? Math.round((e.clientY - d.y) / ROW) : 0;
    if (steps !== d.steps || rowSteps !== d.rows) setDrag({ ...d, steps, rows: rowSteps, moved: true });
  };
  const end = () => {
    const d = dragRef.current;
    if (!d) return;
    setDrag(null);
    // The click that follows a drag must not open the item.
    clicked.current = d.moved;
    commit(apply(d.item, d.kind, d.steps, d.rows), d.item);
  };
  const pointer = { onPointerMove: move, onPointerUp: end, onPointerCancel: () => setDrag(null) };

  const onKeyDown = (item: ScheduleItem) => (e: KeyboardEvent<HTMLElement>) => {
    if (!onItemChange || item.locked) return;
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const side = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    const updown = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!side && !updown) return;
    e.preventDefault();
    if (side) commit(apply(item, e.shiftKey ? 'resize' : 'move', rtl ? -side : side, 0), item);
    else commit(apply(item, 'move', 0, updown), item);
  };

  const preview = drag && apply(drag.item, drag.kind, drag.steps, drag.rows);
  const shown = preview ? items.map((i) => (i.id === preview.id ? preview : i)) : items;
  const now = scale.at(new Date());

  return (
    <div className={cn('overflow-auto rounded-card border border-border bg-surface', className)}>
      <p className="sr-only" role="status">{message}</p>
      <div role="table" aria-label="Schedule" style={{ minWidth: minWidth + 150 }}>
        <div role="row" className="sticky top-0 z-30 flex border-b border-border bg-surface-muted text-xs font-medium text-fg-muted">
          <div role="columnheader" className="sticky start-0 z-10 w-36 shrink-0 border-e border-border bg-surface-muted px-3 py-2.5 sm:w-44">
            {resourceLabel}
          </div>
          <div className="flex flex-1" role="presentation">
            {scale.columns.map((c) => {
              const today = view === 'days' && c.toDateString() === new Date().toDateString();
              return (
                <div key={+c} role="columnheader" className={cn('min-w-0 flex-1 basis-0 truncate border-e border-border px-1.5 py-2.5 last:border-0', today && 'text-primary-soft-fg')}>
                  {view === 'day' ? c.toLocaleTimeString('en-IN', { hour: 'numeric' }) : `${c.toLocaleDateString('en-IN', { weekday: 'short' })} ${c.getDate()}`}
                </div>
              );
            })}
          </div>
        </div>
        {rows.map((r, i) => (
          <Fragment key={r.id}>
            {r.group && r.group !== rows[i - 1]?.group && (
              <div role="row" className="border-b border-border bg-surface-muted/60">
                <div role="rowheader" className="sticky start-0 w-fit px-3 py-1.5 text-xs font-semibold text-fg-muted">
                  {r.group}
                </div>
              </div>
            )}
            <div role="row" className="flex border-b border-border last:border-0" style={{ height: ROW }}>
              <div role="rowheader" className="sticky start-0 z-20 grid w-36 shrink-0 content-center border-e border-border bg-surface px-3 sm:w-44">
                <span className="truncate text-sm font-medium text-fg">{r.name}</span>
                {r.detail && <span className="truncate text-xs text-fg-muted">{r.detail}</span>}
              </div>
              <div
                role="cell"
                data-track={r.id}
                className={cn('relative flex-1', onSlotClick && 'cursor-pointer')}
                onClick={(e) => {
                  if (!onSlotClick || clicked.current || (e.target as HTMLElement).closest('[data-item]')) {
                    clicked.current = false;
                    return;
                  }
                  const box = e.currentTarget.getBoundingClientRect();
                  const x = (e.clientX - box.left) / box.width;
                  const part = getComputedStyle(e.currentTarget).direction === 'rtl' ? 1 - x : x;
                  onSlotClick(r, scale.shift(scale.from, Math.floor(part * scale.steps)));
                }}
              >
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex">
                  {scale.columns.map((c) => (
                    <span key={+c} className={cn('flex-1 border-e border-border/70 last:border-0', view === 'days' && c.getDay() === 0 && 'bg-surface-muted/60')} />
                  ))}
                </div>
                {now >= 0 && now <= 1 && <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 z-10 w-px bg-danger" style={{ insetInlineStart: `${now * 100}%` }} />}
                {shown
                  .filter((s) => s.resourceId === r.id && scale.at(s.end) > 0 && scale.at(s.start) < 1)
                  .map((s) => {
                    const a = Math.max(0, scale.at(s.start));
                    const b = Math.min(1, scale.at(s.end));
                    const source = drag?.item.id === s.id ? drag.item : s;
                    const clash = !allowOverlap && conflictsWith(items, s).length > 0;
                    const when = view === 'day' ? `${clock(s.start)} to ${clock(s.end)}` : `${dayText(s.start)} to ${dayText(s.end)}`;
                    return (
                      <div key={s.id} data-item={s.id} className={cn('absolute inset-y-1.5', drag?.item.id === s.id ? 'z-10' : 'z-0')} style={{ insetInlineStart: `calc(${a * 100}% + 1px)`, width: `calc(${(b - a) * 100}% - 2px)` }}>
                        <button
                          type="button"
                          title={`${s.title}, ${when}`}
                          aria-label={`${s.title}, ${r.name}, ${when}${onItemChange && !s.locked ? '. Arrow keys move it, Shift with left or right changes the length.' : ''}`}
                          onPointerDown={start(source, 'move')}
                          {...pointer}
                          onKeyDown={onKeyDown(s)}
                          onClick={() => {
                            if (!clicked.current) onItemClick?.(source);
                            clicked.current = false;
                          }}
                          className={cn('grid size-full content-center overflow-hidden rounded-control border-s-4 border-current px-2 text-start', softStatic[s.tone ?? 'primary'], onItemChange && !s.locked && 'cursor-grab touch-none active:cursor-grabbing', drag?.item.id === s.id && 'opacity-90 shadow-popover', clash && 'ring-2 ring-danger')}
                        >
                          <span className="truncate text-xs font-semibold">{s.title}</span>
                          <span className="truncate text-[0.6875rem]">{s.detail ?? when}</span>
                        </button>
                        {onItemChange && !s.locked && <span aria-hidden="true" onPointerDown={start(source, 'resize')} {...pointer} className="absolute inset-y-0 end-0 w-2 cursor-ew-resize touch-none" />}
                      </div>
                    );
                  })}
              </div>
            </div>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
