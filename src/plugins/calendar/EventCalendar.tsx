import { useEffect, useMemo, useState, type DragEvent } from 'react';
import { Icon } from '@/icons/Icon';
import { addDays, addMonths, formatDate, isSameDay, isSameMonth, isToday, monthGrid, startOfDay, startOfWeek, weekdayNames, type WeekStart } from '@/plugins/datepicker/dates';
import { cn } from '@/utilities/cn';
import { softStatic, solidStatic, type StatusTone } from '@/utilities/tones';

export interface CalendarEventItem {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  tone?: StatusTone;
  location?: string;
  description?: string;
}

export type CalendarView = 'month' | 'week' | 'day' | 'agenda';

export interface EventCalendarProps {
  events: CalendarEventItem[];
  /** Called with the updated event after a drag. Leave out to disable dragging. */
  onEventChange?: (event: CalendarEventItem) => void;
  onEventClick?: (event: CalendarEventItem) => void;
  /** Click on an empty day (month) or time slot (week/day). */
  onSlotClick?: (start: Date, allDay: boolean) => void;
  view?: CalendarView;
  defaultView?: CalendarView;
  onViewChange?: (view: CalendarView) => void;
  date?: Date;
  defaultDate?: Date;
  onDateChange?: (date: Date) => void;
  weekStartsOn?: WeekStart;
  /** Visible hours in week/day views. Default [7, 21]. */
  hours?: [number, number];
  locale?: string;
  /** Events shown per month cell before "+N more". Default 3. */
  maxPerDay?: number;
  className?: string;
}

const HOUR_PX = 48;
const VIEWS: CalendarView[] = ['month', 'week', 'day', 'agenda'];
const overlaps = (e: CalendarEventItem, day: Date) => startOfDay(e.start) <= startOfDay(day) && startOfDay(e.end) >= startOfDay(day);
const time = (d: Date, locale: string) => d.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' });

/** Lays out overlapping timed events in side-by-side lanes. */
function lanes(list: CalendarEventItem[]) {
  const sorted = [...list].sort((a, b) => a.start.getTime() - b.start.getTime() || b.end.getTime() - a.end.getTime());
  const out: { e: CalendarEventItem; lane: number; lanes: number }[] = [];
  let group: typeof out = [];
  let groupEnd = 0;
  const flush = () => {
    const n = Math.max(1, ...group.map((g) => g.lane + 1));
    group.forEach((g) => (g.lanes = n));
    out.push(...group);
    group = [];
  };
  for (const e of sorted) {
    if (group.length && e.start.getTime() >= groupEnd) flush();
    const used = new Set(group.filter((g) => g.e.end > e.start).map((g) => g.lane));
    let lane = 0;
    while (used.has(lane)) lane++;
    group.push({ e, lane, lanes: 1 });
    groupEnd = Math.max(groupEnd, e.end.getTime());
  }
  flush();
  return out;
}

/** Full event calendar: month, week, day and agenda views, drag to reschedule, click to add, overlapping event lanes and a now line. */
export function EventCalendar({
  events,
  onEventChange,
  onEventClick,
  onSlotClick,
  view: viewProp,
  defaultView = 'month',
  onViewChange,
  date: dateProp,
  defaultDate,
  onDateChange,
  weekStartsOn = 1,
  hours = [7, 21],
  locale = 'en-IN',
  maxPerDay = 3,
  className,
}: EventCalendarProps) {
  const [innerView, setInnerView] = useState(defaultView);
  const [innerDate, setInnerDate] = useState(() => startOfDay(defaultDate ?? new Date()));
  const view = viewProp ?? innerView;
  const date = dateProp ?? innerDate;
  const [now, setNow] = useState(new Date());
  const [dragOver, setDragOver] = useState<string | null>(null);
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  const setView = (v: CalendarView) => {
    setInnerView(v);
    onViewChange?.(v);
  };
  const setDate = (d: Date) => {
    setInnerDate(startOfDay(d));
    onDateChange?.(startOfDay(d));
  };
  const step = (dir: number) => setDate(view === 'month' ? addMonths(date, dir) : view === 'week' ? addDays(date, 7 * dir) : view === 'day' ? addDays(date, dir) : addDays(date, 30 * dir));

  const days = view === 'week' ? Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(date, weekStartsOn), i)) : [date];
  const title =
    view === 'month'
      ? formatDate(date, 'MMMM yyyy', locale)
      : view === 'week'
        ? `${formatDate(days[0]!, 'd MMM', locale)} – ${formatDate(days[6]!, 'd MMM yyyy', locale)}`
        : view === 'day'
          ? formatDate(date, 'EEEE, d MMMM yyyy', locale)
          : `${formatDate(date, 'd MMM', locale)} – ${formatDate(addDays(date, 29), 'd MMM yyyy', locale)}`;

  const sorted = useMemo(() => [...events].sort((a, b) => a.start.getTime() - b.start.getTime()), [events]);

  /* Dragging (native HTML drag and drop; keyboard users reschedule from the event dialog). */
  const onDragStart = (e: DragEvent, ev: CalendarEventItem) => {
    e.dataTransfer.setData('text/x-event', ev.id);
    e.dataTransfer.effectAllowed = 'move';
  };
  const dropOnDay = (e: DragEvent, day: Date) => {
    e.preventDefault();
    setDragOver(null);
    const ev = events.find((x) => x.id === e.dataTransfer.getData('text/x-event'));
    if (!ev || !onEventChange) return;
    const shift = startOfDay(day).getTime() - startOfDay(ev.start).getTime();
    onEventChange({ ...ev, start: new Date(ev.start.getTime() + shift), end: new Date(ev.end.getTime() + shift) });
  };
  const dropOnTime = (e: DragEvent, day: Date) => {
    e.preventDefault();
    setDragOver(null);
    const ev = events.find((x) => x.id === e.dataTransfer.getData('text/x-event'));
    if (!ev || !onEventChange) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const mins = Math.round(((e.clientY - rect.top) / HOUR_PX) * 4) * 15 + hours[0] * 60;
    const start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, mins);
    const dur = ev.allDay ? 60 * 60_000 : ev.end.getTime() - ev.start.getTime();
    onEventChange({ ...ev, allDay: false, start, end: new Date(start.getTime() + dur) });
  };
  const dragProps = (key: string, onDrop: (e: DragEvent) => void) =>
    onEventChange
      ? {
          onDragOver: (e: DragEvent) => {
            if (e.dataTransfer.types.includes('text/x-event')) {
              e.preventDefault();
              setDragOver(key);
            }
          },
          onDragLeave: () => setDragOver((k) => (k === key ? null : k)),
          onDrop,
        }
      : {};

  const chip = (ev: CalendarEventItem, compact = false) => (
    <button
      key={ev.id}
      type="button"
      draggable={!!onEventChange}
      onDragStart={(e) => onDragStart(e, ev)}
      onClick={(e) => {
        e.stopPropagation();
        onEventClick?.(ev);
      }}
      title={`${ev.title}${ev.allDay ? '' : `, ${time(ev.start, locale)}`}`}
      className={cn('flex w-full min-w-0 items-center gap-1 truncate rounded px-1.5 py-0.5 text-start text-xs', ev.allDay ? solidStatic[ev.tone ?? 'primary'] : softStatic[ev.tone ?? 'primary'])}
    >
      {!ev.allDay && !compact && <span className="shrink-0 opacity-75">{time(ev.start, locale)}</span>}
      <span className="truncate font-medium">{ev.title}</span>
    </button>
  );

  const toolbar = (
    <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
      <div className="flex items-center gap-1">
        <button type="button" onClick={() => setDate(new Date())} className="h-8 rounded-control border border-border px-3 text-sm font-medium text-fg hover:bg-surface-muted">
          Today
        </button>
        <button type="button" aria-label="Previous" onClick={() => step(-1)} className="grid size-8 place-items-center rounded-control text-fg-muted hover:bg-surface-muted hover:text-fg">
          <Icon name="chevron-left" size={18} className="rtl:rotate-180" />
        </button>
        <button type="button" aria-label="Next" onClick={() => step(1)} className="grid size-8 place-items-center rounded-control text-fg-muted hover:bg-surface-muted hover:text-fg">
          <Icon name="chevron-right" size={18} className="rtl:rotate-180" />
        </button>
      </div>
      <h2 className="me-auto text-base font-semibold text-fg" aria-live="polite">
        {title}
      </h2>
      <div className="flex rounded-control border border-border p-0.5" role="group" aria-label="View">
        {VIEWS.map((v) => (
          <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={cn('h-7 rounded-[calc(var(--radius-control)-2px)] px-3 text-xs font-medium capitalize', view === v ? 'bg-primary text-on-primary' : 'text-fg-muted hover:text-fg')}>
            {v}
          </button>
        ))}
      </div>
    </div>
  );

  let body;
  if (view === 'month') {
    const grid = monthGrid(date, weekStartsOn);
    body = (
      <div role="grid" aria-label={title}>
        <div role="row" className="grid grid-cols-7 border-b border-border bg-surface-muted/60">
          {weekdayNames(locale, weekStartsOn).map((w) => (
            <div key={w} role="columnheader" className="px-2 py-2 text-xs font-semibold text-fg-muted">
              {w}
            </div>
          ))}
        </div>
        {Array.from({ length: 6 }, (_, r) => (
          <div key={r} role="row" className="grid grid-cols-7">
            {grid.slice(r * 7, r * 7 + 7).map((d) => {
              const list = sorted.filter((e) => overlaps(e, d));
              const key = d.toDateString();
              return (
                <div
                  key={key}
                  role="gridcell"
                  aria-label={`${formatDate(d, 'EEEE d MMMM', locale)}, ${list.length} events`}
                  onClick={() => onSlotClick?.(d, true)}
                  {...dragProps(key, (e) => dropOnDay(e, d))}
                  className={cn(
                    'min-h-28 cursor-pointer border-e border-b border-border p-1.5 transition-colors last:border-e-0 hover:bg-surface-muted/40',
                    !isSameMonth(d, date) && 'bg-surface-muted/30 text-fg-subtle',
                    dragOver === key && 'bg-primary-soft/50',
                  )}
                >
                  <span className={cn('mb-1 inline-grid size-6 place-items-center rounded-full text-xs font-medium', isToday(d) ? 'bg-primary text-on-primary' : 'text-fg-muted')}>{d.getDate()}</span>
                  <div className="space-y-0.5">
                    {list.slice(0, maxPerDay).map((ev) => chip(ev))}
                    {list.length > maxPerDay && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDate(d);
                          setView('day');
                        }}
                        className="w-full px-1.5 text-start text-xs font-medium text-link hover:underline"
                      >
                        +{list.length - maxPerDay} more
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  } else if (view === 'agenda') {
    const range = Array.from({ length: 30 }, (_, i) => addDays(date, i)).map((d) => ({ d, list: sorted.filter((e) => overlaps(e, d)) })).filter((x) => x.list.length);
    body = range.length ? (
      <ol className="divide-y divide-border">
        {range.map(({ d, list }) => (
          <li key={d.toDateString()} className="grid gap-2 p-3 sm:grid-cols-[9rem_1fr]">
            <p className={cn('text-sm font-semibold', isToday(d) ? 'text-link' : 'text-fg')}>
              {formatDate(d, 'EEE, d MMM', locale)}
              {isToday(d) && <span className="ms-2 text-xs font-medium">Today</span>}
            </p>
            <ul className="space-y-1.5">
              {list.map((ev) => (
                <li key={ev.id}>
                  <button type="button" onClick={() => onEventClick?.(ev)} className="flex w-full items-start gap-3 rounded-md p-1.5 text-start hover:bg-surface-muted">
                    <span className={cn('mt-1.5 size-2.5 shrink-0 rounded-full', solidStatic[ev.tone ?? 'primary'])} />
                    <span className="w-28 shrink-0 text-sm text-fg-muted">{ev.allDay ? 'All day' : `${time(ev.start, locale)} – ${time(ev.end, locale)}`}</span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-fg">{ev.title}</span>
                      {ev.location && <span className="block text-xs text-fg-muted">{ev.location}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    ) : (
      <p className="p-8 text-center text-sm text-fg-muted">No events in the next 30 days.</p>
    );
  } else {
    const hourList = Array.from({ length: hours[1] - hours[0] }, (_, i) => hours[0] + i);
    body = (
      <div className="overflow-x-auto">
        <div style={{ minWidth: view === 'week' ? 720 : undefined }}>
          <div className="grid border-b border-border" style={{ gridTemplateColumns: `4rem repeat(${days.length}, minmax(0,1fr))` }}>
            <div />
            {days.map((d) => (
              <div key={d.toDateString()} className="border-s border-border px-2 py-2 text-center">
                <p className="text-xs text-fg-muted">{formatDate(d, 'EEE', locale)}</p>
                <p className={cn('mx-auto mt-0.5 grid size-7 place-items-center rounded-full text-sm font-semibold', isToday(d) ? 'bg-primary text-on-primary' : 'text-fg')}>{d.getDate()}</p>
              </div>
            ))}
            <div className="py-1 pe-2 text-end text-[11px] text-fg-subtle">All day</div>
            {days.map((d) => {
              const key = `all-${d.toDateString()}`;
              return (
                <div key={key} onClick={() => onSlotClick?.(d, true)} {...dragProps(key, (e) => dropOnDay(e, d))} className={cn('min-h-8 space-y-0.5 border-s border-t border-border p-1', dragOver === key && 'bg-primary-soft/50')}>
                  {sorted.filter((e) => e.allDay && overlaps(e, d)).map((ev) => chip(ev, true))}
                </div>
              );
            })}
          </div>
          <div className="grid" style={{ gridTemplateColumns: `4rem repeat(${days.length}, minmax(0,1fr))` }}>
            <div>
              {hourList.map((h) => (
                <div key={h} className="relative pe-2 text-end text-[11px] text-fg-subtle" style={{ height: HOUR_PX }}>
                  <span className="relative -top-2">{h === hours[0] ? '' : time(new Date(2000, 0, 1, h), locale)}</span>
                </div>
              ))}
            </div>
            {days.map((d) => {
              const key = `time-${d.toDateString()}`;
              const timed = sorted.filter((e) => !e.allDay && isSameDay(e.start, d));
              const nowTop = ((now.getHours() - hours[0]) * 60 + now.getMinutes()) * (HOUR_PX / 60);
              return (
                <div
                  key={key}
                  className={cn('relative border-s border-border', dragOver === key && 'bg-primary-soft/30')}
                  style={{ height: hourList.length * HOUR_PX }}
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const mins = Math.floor(((e.clientY - rect.top) / HOUR_PX) * 2) * 30 + hours[0] * 60;
                    onSlotClick?.(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, mins), false);
                  }}
                  {...dragProps(key, (e) => dropOnTime(e, d))}
                >
                  {hourList.map((h) => (
                    <div key={h} className="border-t border-border" style={{ height: HOUR_PX }}>
                      <div className="h-1/2 border-b border-dashed border-border/60" />
                    </div>
                  ))}
                  {lanes(timed).map(({ e: ev, lane, lanes: n }) => {
                    const top = ((ev.start.getHours() - hours[0]) * 60 + ev.start.getMinutes()) * (HOUR_PX / 60);
                    const height = Math.max(20, ((ev.end.getTime() - ev.start.getTime()) / 60_000) * (HOUR_PX / 60));
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        draggable={!!onEventChange}
                        onDragStart={(e) => onDragStart(e, ev)}
                        onClick={(e) => {
                          e.stopPropagation();
                          onEventClick?.(ev);
                        }}
                        className={cn('absolute overflow-hidden rounded-md border-s-4 px-1.5 py-1 text-start text-xs shadow-xs', softStatic[ev.tone ?? 'primary'])}
                        style={{ top, height, insetInlineStart: `calc(${(lane / n) * 100}% + 2px)`, width: `calc(${100 / n}% - 4px)`, borderInlineStartColor: `var(--color-${ev.tone ?? 'primary'})` }}
                      >
                        <span className="block truncate font-semibold">{ev.title}</span>
                        <span className="block truncate opacity-80">
                          {time(ev.start, locale)} – {time(ev.end, locale)}
                        </span>
                      </button>
                    );
                  })}
                  {isToday(d) && nowTop >= 0 && nowTop <= hourList.length * HOUR_PX && (
                    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 z-[1] h-0.5 bg-danger" style={{ top: nowTop }}>
                      <span className="absolute -start-1 -top-1 size-2.5 rounded-full bg-danger" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('overflow-hidden rounded-card border border-border bg-surface', className)}>
      {toolbar}
      {body}
    </div>
  );
}
