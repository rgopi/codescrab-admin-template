import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { controlClass, type ControlSize } from '@/components/forms/Input';
import { useFieldControl } from '@/components/forms/Field';
import { Portal } from '@/components/overlays/Portal';
import { useDismiss } from '@/hooks/useDismiss';
import { useFloating } from '@/hooks/useFloating';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { Calendar, MonthGrid, YearGrid, type CalendarBaseProps } from './Calendar';
import { addDays, formatDate, parseDate, startOfDay, withTime, type DateRange, type DisabledDates } from './dates';

const HEIGHT: Record<ControlSize, string> = { sm: 'h-8 text-sm', md: 'h-10 text-sm', lg: 'h-12 text-base' };

interface FieldBase {
  id?: string;
  name?: string;
  placeholder?: string;
  size?: ControlSize;
  invalid?: boolean;
  disabled?: boolean;
  /** Show a clear (×) button when there is a value. Default true. */
  clearable?: boolean;
  required?: boolean;
  className?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
}

/* ------------------------------------------------------------------ */
/* Shared input + popover shell                                        */
/* ------------------------------------------------------------------ */

function PickerShell({
  text,
  editable,
  onCommit,
  hasValue,
  onClear,
  icon,
  field,
  children,
  closeSignal,
}: {
  text: string;
  editable: boolean;
  /** Called with typed text on Enter or blur. Return false when it cannot be parsed. */
  onCommit?: (text: string) => boolean;
  hasValue: boolean;
  onClear: () => void;
  icon: string;
  field: FieldBase;
  children: (close: () => void) => ReactNode;
  /** Changing this value closes the popover (used after a selection). */
  closeSignal?: unknown;
}) {
  const { size = 'md', clearable = true, disabled, placeholder, className } = field;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const [bad, setBad] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pos = useFloating(wrapRef, panelRef, open, 'bottom-start');
  const close = useCallback(() => setOpen(false), []);
  const refs = useMemo(() => [wrapRef, panelRef], []);
  useDismiss(refs, open, close);
  const a11y = useFieldControl({ id: field.id, invalid: field.invalid || bad, required: field.required, 'aria-describedby': field['aria-describedby'] });
  const { invalid: isInvalid, ...aria } = a11y;

  const first = useRef(true);
  useEffect(() => {
    if (first.current) return void (first.current = false);
    setOpen(false);
  }, [closeSignal]);

  const commit = () => {
    if (draft === null) return;
    const ok = draft.trim() === '' ? (onClear(), true) : (onCommit?.(draft) ?? false);
    setBad(!ok);
    if (ok) setDraft(null);
  };

  const focusPanel = () => panelRef.current?.querySelector<HTMLElement>('[tabindex="0"], button:not([disabled])')?.focus();

  return (
    <div ref={wrapRef} className={cn('relative', className)}>
      <span className="pointer-events-none absolute inset-y-0 start-0 grid w-9 place-items-center text-fg-subtle">
        <Icon name={icon} size={18} />
      </span>
      <input
        ref={inputRef}
        name={field.name}
        aria-label={field['aria-label']}
        {...aria}
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={disabled}
        readOnly={!editable}
        placeholder={placeholder}
        value={draft ?? text}
        onChange={(e) => setDraft(e.target.value)}
        onClick={() => setOpen(true)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            if (draft !== null) commit();
            else setOpen((o) => !o);
          } else if (e.key === 'ArrowDown' || (e.key === ' ' && !editable)) {
            e.preventDefault();
            setOpen(true);
            requestAnimationFrame(focusPanel);
          } else if (e.key === 'Escape' && open) {
            e.stopPropagation();
            setOpen(false);
          }
        }}
        className={cn(controlClass(isInvalid), HEIGHT[size], 'ps-9 pe-16 tabular-nums', !editable && 'cursor-pointer read-only:bg-surface')}
      />
      <span className="absolute inset-y-0 end-1 flex items-center gap-0.5">
        {clearable && hasValue && !disabled && (
          <button
            type="button"
            aria-label="Clear"
            onClick={() => {
              onClear();
              setDraft(null);
              setBad(false);
              inputRef.current?.focus();
            }}
            className="grid size-7 place-items-center rounded-control text-fg-subtle hover:bg-surface-muted hover:text-fg"
          >
            <Icon name="close" size={14} />
          </button>
        )}
        <button
          type="button"
          aria-label={open ? 'Close picker' : 'Open picker'}
          disabled={disabled}
          onClick={() => {
            setOpen((o) => !o);
            if (!open) requestAnimationFrame(focusPanel);
          }}
          className="grid size-7 place-items-center rounded-control text-fg-subtle hover:bg-surface-muted hover:text-fg"
        >
          <Icon name="chevron-down" size={16} />
        </button>
      </span>
      {open && (
        <Portal>
          <div
            ref={panelRef}
            role="dialog"
            aria-label="Choose"
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.stopPropagation();
                setOpen(false);
                inputRef.current?.focus();
              }
            }}
            style={{ position: 'fixed', top: pos?.top ?? -9999, left: pos?.left ?? -9999 }}
            className="z-[80] animate-scale-in"
          >
            {children(() => {
              setOpen(false);
              inputRef.current?.focus();
            })}
          </div>
        </Portal>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Date picker                                                         */
/* ------------------------------------------------------------------ */

export interface RangePreset {
  label: string;
  range: () => DateRange;
}

type PickerCalendarProps = Omit<CalendarBaseProps, 'footer' | 'className' | 'disabled'> & {
  /** Dates that cannot be picked (the field itself uses `disabled`). */
  disabledDates?: DisabledDates;
};

export type DatePickerProps = FieldBase &
  PickerCalendarProps & {
    /** Display and typing format, e.g. "dd/MM/yyyy", "d MMM yyyy". */
    format?: string;
    /** Keep the popover open after choosing. */
    keepOpen?: boolean;
  } & (
    | { mode?: 'single'; value: Date | null; onChange: (v: Date | null) => void; showTime?: boolean; timeStep?: number; use12Hours?: boolean }
    | { mode: 'multiple'; value: Date[]; onChange: (v: Date[]) => void; maxSelections?: number }
    | { mode: 'range'; value: DateRange; onChange: (v: DateRange) => void; presets?: RangePreset[] }
    | { mode: 'week'; value: DateRange; onChange: (v: DateRange) => void }
  );

export const DEFAULT_RANGE_PRESETS: RangePreset[] = [
  { label: 'Today', range: () => ({ start: startOfDay(new Date()), end: startOfDay(new Date()) }) },
  { label: 'Last 7 days', range: () => ({ start: addDays(startOfDay(new Date()), -6), end: startOfDay(new Date()) }) },
  { label: 'Last 30 days', range: () => ({ start: addDays(startOfDay(new Date()), -29), end: startOfDay(new Date()) }) },
  { label: 'This month', range: () => ({ start: new Date(new Date().getFullYear(), new Date().getMonth(), 1), end: startOfDay(new Date()) }) },
  {
    label: 'Last month',
    range: () => ({ start: new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1), end: new Date(new Date().getFullYear(), new Date().getMonth(), 0) }),
  },
  // Indian financial year: 1 April to 31 March.
  {
    label: 'This financial year',
    range: () => {
      const now = new Date();
      const y = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
      return { start: new Date(y, 3, 1), end: new Date(y + 1, 2, 31) };
    },
  },
];

const RANGE_SEP = ' – ';

/**
 * Date picker field: single date (optionally with time), multiple dates,
 * a range (with presets and two months) or a whole week.
 */
export function DatePicker(props: DatePickerProps) {
  const { format: fmtProp, keepOpen, min, max, disabledDates, weekStartsOn, locale = 'en-IN', showWeekNumbers, events, numberOfMonths, defaultMonth } = props;
  const field: FieldBase = props;
  const cal = { min, max, disabled: disabledDates, weekStartsOn, locale, showWeekNumbers, events, defaultMonth };

  if (props.mode === 'multiple') {
    const fmt = fmtProp ?? 'd MMM';
    const text = props.value.length > 3 ? `${props.value.length} dates selected` : props.value.map((d) => formatDate(d, fmt, locale)).join(', ');
    return (
      <PickerShell text={text} editable={false} hasValue={props.value.length > 0} onClear={() => props.onChange([])} icon="calendar" field={field}>
        {(close) => (
          <Calendar
            {...cal}
            mode="multiple"
            value={props.value}
            onChange={props.onChange}
            maxSelections={props.maxSelections}
            footer={<PanelActions onDone={close} onClear={() => props.onChange([])} note={`${props.value.length} selected`} />}
          />
        )}
      </PickerShell>
    );
  }

  if (props.mode === 'range' || props.mode === 'week') {
    const fmt = fmtProp ?? 'dd/MM/yyyy';
    const { start, end } = props.value;
    const text = start ? `${formatDate(start, fmt, locale)}${RANGE_SEP}${end ? formatDate(end, fmt, locale) : ''}` : '';
    const presets = props.mode === 'range' ? props.presets : undefined;
    const onCommit = (t: string) => {
      const [a, b] = t.split(/\s[–-]\s|\s+to\s+/);
      const s = a ? parseDate(a, fmt) : null;
      const e = b ? parseDate(b, fmt) : null;
      if (!s || !e) return false;
      props.onChange(s <= e ? { start: s, end: e } : { start: e, end: s });
      return true;
    };
    return (
      <PickerShell
        text={text}
        editable={props.mode === 'range'}
        onCommit={onCommit}
        hasValue={!!start}
        onClear={() => props.onChange({ start: null, end: null })}
        icon={props.mode === 'week' ? 'calendar-week' : 'calendar-range'}
        field={field}
        closeSignal={keepOpen ? undefined : end?.getTime()}
      >
        {() => (
          <div className="flex overflow-hidden rounded-card border border-border bg-surface shadow-popover">
            {presets && (
              <ul className="hidden w-40 shrink-0 space-y-0.5 border-e border-border p-2 sm:block" aria-label="Quick ranges">
                {presets.map((p) => (
                  <li key={p.label}>
                    <button
                      type="button"
                      onClick={() => props.onChange(p.range())}
                      className="w-full rounded-control px-2.5 py-1.5 text-start text-sm text-fg-muted hover:bg-surface-muted hover:text-fg"
                    >
                      {p.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <Calendar
              {...cal}
              mode={props.mode}
              value={props.value}
              onChange={props.onChange}
              numberOfMonths={props.mode === 'range' ? (numberOfMonths ?? 2) : 1}
              className="rounded-none border-0 shadow-none"
            />
          </div>
        )}
      </PickerShell>
    );
  }

  // Single date, optionally with time.
  const { showTime, timeStep = 5, use12Hours = true } = props;
  const fmt = fmtProp ?? (showTime ? (use12Hours ? 'dd/MM/yyyy hh:mm a' : 'dd/MM/yyyy HH:mm') : 'dd/MM/yyyy');
  const value = props.value;
  const onCommit = (t: string) => {
    const d = parseDate(t, fmt);
    if (!d) return false;
    props.onChange(d);
    return true;
  };
  return (
    <PickerShell
      text={formatDate(value, fmt, locale)}
      editable
      onCommit={onCommit}
      hasValue={!!value}
      onClear={() => props.onChange(null)}
      icon={showTime ? 'calendar-clock' : 'calendar'}
      field={field}
      closeSignal={keepOpen || showTime ? undefined : value?.getTime()}
    >
      {(close) => (
        <Calendar
          {...cal}
          mode="single"
          value={value}
          onChange={(d) => props.onChange(d ? (showTime ? withTime(d, value) : d) : null)}
          numberOfMonths={numberOfMonths}
          className="shadow-popover"
          footer={
            showTime ? (
              <div className="space-y-3">
                <TimeColumns
                  value={value}
                  onChange={(t) => props.onChange(withTime(value ?? new Date(), t))}
                  step={timeStep}
                  use12Hours={use12Hours}
                />
                <PanelActions
                  onDone={close}
                  onClear={() => props.onChange(null)}
                  extra={
                    <button type="button" className="text-sm font-medium text-link hover:underline" onClick={() => props.onChange(new Date())}>
                      Now
                    </button>
                  }
                />
              </div>
            ) : (
              <div className="flex justify-between">
                <button type="button" className="text-sm font-medium text-link hover:underline" onClick={() => props.onChange(startOfDay(new Date()))}>
                  Today
                </button>
                {value && (
                  <button type="button" className="text-sm text-fg-muted hover:text-fg" onClick={() => props.onChange(null)}>
                    Clear
                  </button>
                )}
              </div>
            )
          }
        />
      )}
    </PickerShell>
  );
}

function PanelActions({ onDone, onClear, note, extra }: { onDone: () => void; onClear: () => void; note?: string; extra?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        {extra}
        <button type="button" className="text-sm text-fg-muted hover:text-fg" onClick={onClear}>
          Clear
        </button>
        {note && <span className="text-xs text-fg-subtle">{note}</span>}
      </div>
      <button type="button" onClick={onDone} className="rounded-control bg-primary px-3 py-1.5 text-sm font-medium text-on-primary hover:bg-primary-hover">
        Done
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Month and year pickers                                              */
/* ------------------------------------------------------------------ */

export type MonthPickerProps = FieldBase & { value: Date | null; onChange: (v: Date | null) => void; min?: Date | null; max?: Date | null; format?: string; locale?: string };

export function MonthPicker({ value, onChange, min, max, format = 'MMMM yyyy', locale = 'en-IN', ...field }: MonthPickerProps) {
  return (
    <PickerShell text={formatDate(value, format, locale)} editable={false} hasValue={!!value} onClear={() => onChange(null)} icon="calendar" field={field} closeSignal={value?.getTime()}>
      {() => (
        <div className="rounded-card border border-border bg-surface p-3 shadow-popover">
          <MonthGrid value={value ?? new Date()} selected={value} onChange={onChange} min={min} max={max} locale={locale} />
        </div>
      )}
    </PickerShell>
  );
}

export type YearPickerProps = FieldBase & { value: Date | null; onChange: (v: Date | null) => void; min?: Date | null; max?: Date | null };

export function YearPicker({ value, onChange, min, max, ...field }: YearPickerProps) {
  return (
    <PickerShell text={value ? String(value.getFullYear()) : ''} editable={false} hasValue={!!value} onClear={() => onChange(null)} icon="calendar" field={field} closeSignal={value?.getTime()}>
      {() => (
        <div className="rounded-card border border-border bg-surface p-3 shadow-popover">
          <YearGrid value={value ?? new Date()} selected={value} onChange={onChange} min={min} max={max} />
        </div>
      )}
    </PickerShell>
  );
}

/* ------------------------------------------------------------------ */
/* Time                                                                */
/* ------------------------------------------------------------------ */

/** Scrollable hour / minute / (second) / AM-PM columns. */
export function TimeColumns({
  value,
  onChange,
  step = 5,
  use12Hours = true,
  showSeconds,
  minTime,
  maxTime,
}: {
  value: Date | null;
  onChange: (d: Date) => void;
  step?: number;
  use12Hours?: boolean;
  showSeconds?: boolean;
  /** "HH:mm", inclusive. */
  minTime?: string;
  maxTime?: string;
}) {
  const base = value ?? new Date(2000, 0, 1, 9, 0, 0);
  const h = base.getHours();
  const set = (hours: number, minutes = base.getMinutes(), seconds = base.getSeconds()) => {
    const d = new Date(base);
    d.setHours(hours, minutes, seconds, 0);
    onChange(d);
  };
  const toMin = (t?: string) => (t ? +t.split(':')[0]! * 60 + +t.split(':')[1]! : null);
  const lo = toMin(minTime);
  const hi = toMin(maxTime);
  const off = (hours: number, minutes: number) => (lo !== null && hours * 60 + minutes < lo) || (hi !== null && hours * 60 + minutes > hi);

  const hours = use12Hours ? Array.from({ length: 12 }, (_, i) => (i === 0 ? 12 : i)) : Array.from({ length: 24 }, (_, i) => i);
  const toH24 = (hv: number) => (use12Hours ? (hv % 12) + (h >= 12 ? 12 : 0) : hv);
  const minutes = Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step);

  return (
    <div className="flex gap-1" role="group" aria-label="Time">
      <Column label="Hours" items={hours} isSelected={(v) => toH24(v) === h} isOff={(v) => off(toH24(v), 59) && off(toH24(v), 0)} onPick={(v) => set(toH24(v))} pad={!use12Hours} />
      <Column label="Minutes" items={minutes} isSelected={(v) => v === base.getMinutes()} isOff={(v) => off(h, v)} onPick={(v) => set(h, v)} pad />
      {showSeconds && <Column label="Seconds" items={Array.from({ length: 60 }, (_, i) => i)} isSelected={(v) => v === base.getSeconds()} onPick={(v) => set(h, base.getMinutes(), v)} pad />}
      {use12Hours && (
        <div className="flex flex-col gap-1 ps-1">
          {(['AM', 'PM'] as const).map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={(h >= 12) === (p === 'PM')}
              onClick={() => set(p === 'AM' ? h % 12 : (h % 12) + 12)}
              className={cn('h-8 rounded-control px-2.5 text-sm', (h >= 12) === (p === 'PM') ? 'bg-primary text-on-primary' : 'hover:bg-surface-muted')}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Column({ label, items, isSelected, isOff, onPick, pad }: { label: string; items: number[]; isSelected: (v: number) => boolean; isOff?: (v: number) => boolean; onPick: (v: number) => void; pad?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (el && ref.current) ref.current.scrollTop = el.offsetTop - ref.current.clientHeight / 2 + el.clientHeight / 2;
  }, []);
  return (
    <div ref={ref} role="listbox" aria-label={label} className="h-48 w-14 overflow-y-auto overscroll-contain rounded-control border border-border p-1 [scrollbar-width:thin]">
      {items.map((v) => {
        const sel = isSelected(v);
        const disabled = isOff?.(v);
        return (
          <button
            key={v}
            type="button"
            role="option"
            aria-selected={sel}
            disabled={disabled}
            onClick={() => onPick(v)}
            className={cn(
              'block h-8 w-full rounded-control text-sm tabular-nums',
              sel ? 'bg-primary font-semibold text-on-primary' : 'hover:bg-surface-muted',
              disabled && 'cursor-not-allowed opacity-40 hover:bg-transparent',
            )}
          >
            {pad ? String(v).padStart(2, '0') : v}
          </button>
        );
      })}
    </div>
  );
}

export type TimePickerProps = FieldBase & {
  value: Date | null;
  onChange: (v: Date | null) => void;
  step?: number;
  use12Hours?: boolean;
  showSeconds?: boolean;
  minTime?: string;
  maxTime?: string;
};

/** Time field with typing ("09:30 AM" or "21:30") and a column picker. */
export function TimePicker({ value, onChange, step = 5, use12Hours = true, showSeconds, minTime, maxTime, ...field }: TimePickerProps) {
  const fmt = `${use12Hours ? 'hh' : 'HH'}:mm${showSeconds ? ':ss' : ''}${use12Hours ? ' a' : ''}`;
  return (
    <PickerShell
      text={formatDate(value, fmt)}
      editable
      onCommit={(t) => {
        const d = parseDate(t, fmt) ?? parseDate(t, showSeconds ? 'HH:mm:ss' : 'HH:mm');
        if (!d) return false;
        onChange(withTime(value ?? new Date(), d));
        return true;
      }}
      hasValue={!!value}
      onClear={() => onChange(null)}
      icon="clock"
      field={{ placeholder: use12Hours ? 'hh:mm AM' : 'HH:mm', ...field }}
    >
      {(close) => (
        <div className="space-y-3 rounded-card border border-border bg-surface p-3 shadow-popover">
          <TimeColumns value={value} onChange={onChange} step={step} use12Hours={use12Hours} showSeconds={showSeconds} minTime={minTime} maxTime={maxTime} />
          <PanelActions onDone={close} onClear={() => onChange(null)} extra={<button type="button" className="text-sm font-medium text-link hover:underline" onClick={() => onChange(new Date())}>Now</button>} />
        </div>
      )}
    </PickerShell>
  );
}

export interface TimeRange {
  start: Date | null;
  end: Date | null;
}

/** Start and end time; the end must be after the start. */
export function TimeRangePicker({
  value,
  onChange,
  step = 15,
  use12Hours = true,
  className,
  disabled,
}: {
  value: TimeRange;
  onChange: (v: TimeRange) => void;
  step?: number;
  use12Hours?: boolean;
  className?: string;
  disabled?: boolean;
}) {
  const hhmm = (d: Date | null) => (d ? `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : undefined);
  const invalid = !!value.start && !!value.end && value.end <= value.start;
  // The start field takes the surrounding <Field> id; the end field needs its own.
  const endId = useId();
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <TimePicker value={value.start} onChange={(start) => onChange({ ...value, start })} step={step} use12Hours={use12Hours} aria-label="Start time" className="min-w-36 flex-1" disabled={disabled} maxTime={hhmm(value.end)} />
      <span className="text-sm text-fg-muted">to</span>
      <TimePicker value={value.end} onChange={(end) => onChange({ ...value, end })} step={step} use12Hours={use12Hours} id={endId} aria-label="End time" className="min-w-36 flex-1" disabled={disabled} minTime={hhmm(value.start)} invalid={invalid} />
      {invalid && (
        <p className="w-full text-xs text-danger" role="alert">
          End time must be after the start time.
        </p>
      )}
    </div>
  );
}
