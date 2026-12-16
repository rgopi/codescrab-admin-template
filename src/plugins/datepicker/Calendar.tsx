import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { bgTone, type Tone } from '@/utilities/tones';
import {
  addDays,
  addMonths,
  addYears,
  compareDay,
  endOfWeek,
  inRange,
  isDisabledDate,
  isSameDay,
  isSameMonth,
  isToday,
  isoWeek,
  monthGrid,
  monthNames,
  sortDates,
  startOfMonth,
  startOfWeek,
  weekdayNames,
  type DateRange,
  type DisabledDates,
  type WeekStart,
} from './dates';

export interface CalendarEvent {
  date: Date;
  tone?: Tone;
  label?: string;
}

export interface CalendarBaseProps {
  min?: Date | null;
  max?: Date | null;
  disabled?: DisabledDates;
  /** 0 = Sunday (default), 1 = Monday... */
  weekStartsOn?: WeekStart;
  locale?: string;
  showWeekNumbers?: boolean;
  /** Months shown side by side (1 or 2). */
  numberOfMonths?: 1 | 2;
  /** Dates marked with a dot (events, holidays, deadlines). */
  events?: CalendarEvent[];
  showOutsideDays?: boolean;
  /** Month shown first. Defaults to the selected date or today. */
  defaultMonth?: Date;
  /** Content under the grid, e.g. a time picker or buttons. */
  footer?: ReactNode;
  className?: string;
}

export type CalendarProps = CalendarBaseProps &
  (
    | { mode?: 'single'; value: Date | null; onChange: (value: Date | null) => void }
    | { mode: 'multiple'; value: Date[]; onChange: (value: Date[]) => void; maxSelections?: number }
    | { mode: 'range' | 'week'; value: DateRange; onChange: (value: DateRange) => void }
  );

type View = 'days' | 'months' | 'years';

function firstSelected(p: CalendarProps): Date | null {
  if (p.mode === 'multiple') return p.value[0] ?? null;
  if (p.mode === 'range' || p.mode === 'week') return p.value.start;
  return p.value as Date | null;
}

/**
 * Inline calendar: single, multiple, range and week selection, min/max and
 * disabled dates, event dots, week numbers, one or two months, and month and
 * year views. Keyboard: arrows, PageUp/PageDown (Shift for years), Home/End,
 * Enter or Space to select.
 */
export function Calendar(props: CalendarProps) {
  const {
    min,
    max,
    disabled,
    weekStartsOn = 0,
    locale = 'en-IN',
    showWeekNumbers,
    numberOfMonths = 1,
    events,
    showOutsideDays = true,
    defaultMonth,
    footer,
    className,
  } = props;
  const initial = defaultMonth ?? firstSelected(props) ?? new Date();
  const [month, setMonth] = useState(() => startOfMonth(initial));
  const [focused, setFocused] = useState<Date>(() => initial);
  const [view, setView] = useState<View>('days');
  const [hover, setHover] = useState<Date | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const keyboardMove = useRef(false);

  const months = Array.from({ length: numberOfMonths }, (_, i) => addMonths(month, i));
  const isOff = (d: Date) => isDisabledDate(d, { min, max, disabled });

  // Move DOM focus after keyboard navigation (not on clicks or first render).
  useEffect(() => {
    if (!keyboardMove.current) return;
    keyboardMove.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus();
  }, [focused, month]);

  const moveFocus = (d: Date) => {
    keyboardMove.current = true;
    setFocused(d);
    const last = addMonths(month, numberOfMonths - 1);
    if (compareDay(d, startOfMonth(month)) < 0) setMonth(startOfMonth(d));
    else if (compareDay(d, addMonths(startOfMonth(last), 1)) >= 0) setMonth(startOfMonth(addMonths(d, -(numberOfMonths - 1))));
  };

  const select = (d: Date) => {
    if (isOff(d)) return;
    setFocused(d);
    switch (props.mode) {
      case 'multiple': {
        const exists = props.value.some((x) => isSameDay(x, d));
        if (exists) props.onChange(props.value.filter((x) => !isSameDay(x, d)));
        else if (!props.maxSelections || props.value.length < props.maxSelections) props.onChange(sortDates([...props.value, d]));
        break;
      }
      case 'range': {
        const { start, end } = props.value;
        if (!start || end) props.onChange({ start: d, end: null });
        else props.onChange(compareDay(d, start) < 0 ? { start: d, end: start } : { start, end: d });
        break;
      }
      case 'week':
        props.onChange({ start: startOfWeek(d, weekStartsOn), end: endOfWeek(d, weekStartsOn) });
        break;
      default:
        props.onChange(isSameDay(props.value, d) ? null : d);
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const dir = rtl ? -1 : 1;
    const map: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focused, -dir),
      ArrowRight: () => addDays(focused, dir),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      PageUp: () => (e.shiftKey ? addYears(focused, -1) : addMonths(focused, -1)),
      PageDown: () => (e.shiftKey ? addYears(focused, 1) : addMonths(focused, 1)),
      Home: () => startOfWeek(focused, weekStartsOn),
      End: () => endOfWeek(focused, weekStartsOn),
    };
    if (map[e.key]) {
      e.preventDefault();
      moveFocus(map[e.key]!());
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      select(focused);
    }
  };

  const dayState = (d: Date) => {
    if (props.mode === 'multiple') return { selected: props.value.some((x) => isSameDay(x, d)), middle: false, edge: false };
    if (props.mode === 'range' || props.mode === 'week') {
      const { start, end } = props.value;
      const previewEnd = props.mode === 'range' && start && !end ? hover : null;
      const weekPreview = props.mode === 'week' && hover && !inRange(d, start, end) ? inRange(d, startOfWeek(hover, weekStartsOn), endOfWeek(hover, weekStartsOn)) : false;
      const to = end ?? previewEnd;
      const isEdge = isSameDay(d, start) || isSameDay(d, to);
      return { selected: isEdge, middle: (!isEdge && inRange(d, start, to)) || weekPreview, edge: isEdge };
    }
    return { selected: isSameDay(props.value as Date | null, d), middle: false, edge: false };
  };

  const weekdays = weekdayNames(locale, weekStartsOn, 'short');
  const title = (m: Date) => m.toLocaleDateString(locale, { month: 'long', year: 'numeric' });

  return (
    <div className={cn('inline-block rounded-card border border-border bg-surface p-3 text-sm text-fg shadow-card', className)}>
      {view === 'days' ? (
        <div className="flex flex-col gap-4 sm:flex-row" ref={gridRef}>
          {months.map((m, mi) => (
            <div key={m.toISOString()} className="min-w-0">
              <div className="mb-2 flex h-9 items-center justify-between gap-1">
                {mi === 0 ? (
                  <NavButton label="Previous month" icon="chevron-left" onClick={() => setMonth(addMonths(month, -1))} />
                ) : (
                  <span className="size-8" />
                )}
                <button
                  type="button"
                  onClick={() => setView('months')}
                  className="rounded-control px-2 py-1 font-semibold hover:bg-surface-muted"
                  aria-label={`${title(m)}, choose month`}
                  aria-live="polite"
                >
                  {title(m)}
                </button>
                {mi === months.length - 1 ? (
                  <NavButton label="Next month" icon="chevron-right" onClick={() => setMonth(addMonths(month, 1))} />
                ) : (
                  <span className="size-8" />
                )}
              </div>
              <div role="grid" aria-label={title(m)} onKeyDown={onKeyDown} onMouseLeave={() => setHover(null)}>
                <div role="row" className={cn('grid', showWeekNumbers ? 'grid-cols-8' : 'grid-cols-7')}>
                  {showWeekNumbers && (
                    <span role="columnheader" className="grid h-8 place-items-center text-xs text-fg-subtle" aria-label="Week number">
                      Wk
                    </span>
                  )}
                  {weekdays.map((w) => (
                    <span key={w} role="columnheader" className="grid h-8 place-items-center text-xs font-medium text-fg-subtle">
                      {w.slice(0, 2)}
                    </span>
                  ))}
                </div>
                {chunk(monthGrid(m, weekStartsOn), 7).map((week) => (
                  <div role="row" key={week[0]!.toISOString()} className={cn('grid', showWeekNumbers ? 'grid-cols-8' : 'grid-cols-7')}>
                    {showWeekNumbers && (
                      <span role="rowheader" className="grid size-9 place-items-center text-xs text-fg-subtle">
                        {isoWeek(week[0]!)}
                      </span>
                    )}
                    {week.map((d) => {
                      const outside = !isSameMonth(d, m);
                      if (outside && (!showOutsideDays || numberOfMonths > 1)) return <span key={d.toISOString()} role="gridcell" className="size-9" />;
                      const off = isOff(d);
                      const { selected, middle } = dayState(d);
                      const dayEvents = events?.filter((ev) => isSameDay(ev.date, d)) ?? [];
                      const focus = isSameDay(d, focused) && isSameMonth(d, m);
                      return (
                        <div key={d.toISOString()} role="gridcell" aria-selected={selected || middle || undefined} className={cn('relative grid place-items-center py-0.5', middle && 'bg-primary-soft')}>
                          <button
                            type="button"
                            tabIndex={focus ? 0 : -1}
                            disabled={off}
                            onClick={() => select(d)}
                            onMouseEnter={() => setHover(d)}
                            onFocus={() => setFocused(d)}
                            aria-label={`${d.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}${dayEvents.length ? `, ${dayEvents.map((ev) => ev.label ?? 'event').join(', ')}` : ''}`}
                            aria-current={isToday(d) ? 'date' : undefined}
                            className={cn(
                              'relative grid size-8 place-items-center rounded-control tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring',
                              selected
                                ? 'bg-primary font-semibold text-on-primary hover:bg-primary-hover'
                                : middle
                                  ? 'text-primary-soft-fg hover:bg-primary/15'
                                  : 'hover:bg-surface-muted',
                              outside && !selected && 'text-fg-subtle',
                              isToday(d) && !selected && 'font-semibold text-primary ring-1 ring-primary/40',
                              off && 'cursor-not-allowed text-fg-subtle line-through opacity-50 hover:bg-transparent',
                            )}
                          >
                            {d.getDate()}
                            {dayEvents.length > 0 && (
                              <span className="absolute bottom-0.5 flex gap-0.5">
                                {dayEvents.slice(0, 3).map((ev, i) => (
                                  <span key={i} className={cn('size-1 rounded-full', selected ? 'bg-on-primary' : bgTone[ev.tone ?? 'primary'])} />
                                ))}
                              </span>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : view === 'months' ? (
        <MonthGrid
          value={month}
          locale={locale}
          min={min}
          max={max}
          onYearClick={() => setView('years')}
          onChange={(d) => {
            setMonth(startOfMonth(d));
            setFocused(new Date(d.getFullYear(), d.getMonth(), Math.min(focused.getDate(), 28)));
            setView('days');
          }}
        />
      ) : (
        <YearGrid
          value={month}
          min={min}
          max={max}
          onChange={(d) => {
            setMonth(new Date(d.getFullYear(), month.getMonth(), 1));
            setView('months');
          }}
        />
      )}
      {footer && <div className="mt-3 border-t border-border pt-3">{footer}</div>}
    </div>
  );
}

function chunk<T>(list: T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, i * size + size));
}

function NavButton({ label, icon, onClick }: { label: string; icon: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid size-8 place-items-center rounded-control text-fg-muted hover:bg-surface-muted hover:text-fg rtl:-scale-x-100"
    >
      <Icon name={icon} size={18} />
    </button>
  );
}

const cellClass = (selected: boolean, off: boolean) =>
  cn(
    'h-10 rounded-control px-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-ring',
    selected ? 'bg-primary font-semibold text-on-primary' : 'hover:bg-surface-muted',
    off && 'cursor-not-allowed text-fg-subtle opacity-50 hover:bg-transparent',
  );

/** 12-month panel. Used by the calendar header and by MonthPicker. */
export function MonthGrid({
  value,
  onChange,
  min,
  max,
  locale = 'en-IN',
  onYearClick,
  selected,
}: {
  value: Date;
  onChange: (d: Date) => void;
  min?: Date | null;
  max?: Date | null;
  locale?: string;
  onYearClick?: () => void;
  /** Month to highlight (defaults to `value`). */
  selected?: Date | null;
}) {
  const [year, setYear] = useState(value.getFullYear());
  const names = useMemo(() => monthNames(locale, 'short'), [locale]);
  const hi = selected === undefined ? value : selected;
  return (
    <div className="w-64">
      <div className="mb-2 flex h-9 items-center justify-between">
        <NavButton label="Previous year" icon="chevron-left" onClick={() => setYear((y) => y - 1)} />
        <button type="button" onClick={onYearClick} disabled={!onYearClick} className="rounded-control px-2 py-1 font-semibold enabled:hover:bg-surface-muted">
          {year}
        </button>
        <NavButton label="Next year" icon="chevron-right" onClick={() => setYear((y) => y + 1)} />
      </div>
      <div className="grid grid-cols-3 gap-1">
        {names.map((n, i) => {
          const d = new Date(year, i, 1);
          const off = (!!min && d < startOfMonth(min)) || (!!max && d > max);
          return (
            <button key={n} type="button" disabled={off} onClick={() => onChange(d)} className={cellClass(isSameMonth(d, hi), off)}>
              {n}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** 12-year panel. Used by the calendar header and by YearPicker. */
export function YearGrid({ value, onChange, min, max, selected }: { value: Date; onChange: (d: Date) => void; min?: Date | null; max?: Date | null; selected?: Date | null }) {
  const [start, setStart] = useState(value.getFullYear() - (value.getFullYear() % 12));
  const hi = selected === undefined ? value : selected;
  return (
    <div className="w-64">
      <div className="mb-2 flex h-9 items-center justify-between">
        <NavButton label="Previous years" icon="chevron-left" onClick={() => setStart((s) => s - 12)} />
        <span className="font-semibold">
          {start} – {start + 11}
        </span>
        <NavButton label="Next years" icon="chevron-right" onClick={() => setStart((s) => s + 12)} />
      </div>
      <div className="grid grid-cols-3 gap-1">
        {Array.from({ length: 12 }, (_, i) => start + i).map((y) => {
          const off = (!!min && y < min.getFullYear()) || (!!max && y > max.getFullYear());
          return (
            <button key={y} type="button" disabled={off} onClick={() => onChange(new Date(y, 0, 1))} className={cellClass(hi?.getFullYear() === y, off)}>
              {y}
            </button>
          );
        })}
      </div>
    </div>
  );
}
