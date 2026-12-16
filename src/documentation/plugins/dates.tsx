import { useState } from 'react';
import { Field } from '@/components/forms/Field';
import { Calendar } from '@/plugins/datepicker/Calendar';
import { DEFAULT_RANGE_PRESETS, DatePicker, MonthPicker, TimePicker, TimeRangePicker, YearPicker, type TimeRange } from '@/plugins/datepicker/Pickers';
import { addDays, formatDate, startOfDay, type DateRange } from '@/plugins/datepicker/dates';
import type { ComponentDoc } from '../types';

const today = startOfDay(new Date());
const isWeekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;
const show = (d: Date | null, f = 'd MMM yyyy') => (d ? formatDate(d, f) : '—');

function SingleDemo() {
  const [d, setD] = useState<Date | null>(today);
  return (
    <div className="w-72 space-y-2">
      <Field label="Invoice date">
        <DatePicker value={d} onChange={setD} />
      </Field>
      <p className="text-xs text-fg-muted">Value: {show(d, 'EEEE, d MMMM yyyy')}</p>
    </div>
  );
}

function RangeDemo() {
  const [r, setR] = useState<DateRange>({ start: addDays(today, -6), end: today });
  return (
    <div className="w-80 space-y-2">
      <Field label="Report period">
        <DatePicker mode="range" value={r} onChange={setR} presets={DEFAULT_RANGE_PRESETS} />
      </Field>
      <p className="text-xs text-fg-muted">
        {show(r.start)} to {show(r.end)}
      </p>
    </div>
  );
}

function RestrictedDemo() {
  const [d, setD] = useState<Date | null>(null);
  return (
    <div className="w-72">
      <Field label="Delivery date" hint="Weekdays in the next 30 days">
        <DatePicker value={d} onChange={setD} min={addDays(today, 1)} max={addDays(today, 30)} disabledDates={isWeekend} placeholder="dd/mm/yyyy" />
      </Field>
    </div>
  );
}

function DateTimeDemo() {
  const [d, setD] = useState<Date | null>(null);
  return (
    <div className="w-72">
      <Field label="Meeting starts">
        <DatePicker value={d} onChange={setD} showTime timeStep={15} placeholder="dd/mm/yyyy hh:mm AM" />
      </Field>
    </div>
  );
}

function MultipleDemo() {
  const [list, setList] = useState<Date[]>([addDays(today, 2), addDays(today, 5)]);
  return (
    <div className="w-72">
      <Field label="Leave days" hint="Up to 5 days">
        <DatePicker mode="multiple" value={list} onChange={setList} maxSelections={5} min={today} />
      </Field>
    </div>
  );
}

function WeekMonthYearDemo() {
  const [w, setW] = useState<DateRange>({ start: null, end: null });
  const [m, setM] = useState<Date | null>(new Date(today.getFullYear(), today.getMonth(), 1));
  const [y, setY] = useState<Date | null>(null);
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-3">
      <Field label="Week">
        <DatePicker mode="week" value={w} onChange={setW} weekStartsOn={1} format="d MMM" />
      </Field>
      <Field label="Month">
        <MonthPicker value={m} onChange={setM} />
      </Field>
      <Field label="Year">
        <YearPicker value={y} onChange={setY} />
      </Field>
    </div>
  );
}

function InlineDemo() {
  const [d, setD] = useState<Date | null>(today);
  return (
    <Calendar
      value={d}
      onChange={setD}
      showWeekNumbers
      events={[
        { date: addDays(today, 2), tone: 'danger', label: 'GST filing due' },
        { date: addDays(today, 6), tone: 'success', label: 'Payroll' },
        { date: addDays(today, 6), tone: 'info', label: 'Team review' },
        { date: addDays(today, 12), tone: 'warning', label: 'Holiday' },
      ]}
    />
  );
}

function InlineRangeDemo() {
  const [r, setR] = useState<DateRange>({ start: null, end: null });
  return <Calendar mode="range" value={r} onChange={setR} numberOfMonths={2} min={today} />;
}

function TimeDemo() {
  const [t, setT] = useState<Date | null>(null);
  const [r, setR] = useState<TimeRange>({ start: null, end: null });
  return (
    <div className="grid w-full max-w-xl gap-4">
      <Field label="Reminder time">
        <TimePicker value={t} onChange={setT} className="w-48" />
      </Field>
      <Field label="Office hours">
        <TimeRangePicker value={r} onChange={setR} step={30} />
      </Field>
    </div>
  );
}

const dateProps = [
  { name: 'mode', type: "'single' | 'multiple' | 'range' | 'week'", default: "'single'", description: 'What the user picks.' },
  { name: 'value / onChange', type: 'Date | null · Date[] · DateRange', description: 'Controlled value; the type follows mode.' },
  { name: 'format', type: 'string', default: "'dd/MM/yyyy'", description: 'Display and typing format. Tokens: yyyy yy MMMM MMM MM M dd d EEEE EEE HH H hh h mm ss a.' },
  { name: 'min / max', type: 'Date', description: 'Earliest and latest selectable date.' },
  { name: 'disabledDates', type: 'Date[] | (date) => boolean', description: 'Dates that cannot be picked (holidays, weekends...). On <Calendar> this prop is called disabled.' },
  { name: 'weekStartsOn', type: '0–6', default: '0', description: 'First day of the week (0 = Sunday, 1 = Monday).' },
  { name: 'showTime', type: 'boolean', default: 'false', description: 'Single mode: adds hour/minute columns (date and time picker).' },
  { name: 'timeStep / use12Hours', type: 'number / boolean', default: '5 / true', description: 'Minute step and 12-hour clock for showTime.' },
  { name: 'presets', type: 'RangePreset[]', description: 'Range mode: quick ranges. DEFAULT_RANGE_PRESETS includes the Indian financial year.' },
  { name: 'maxSelections', type: 'number', description: 'Multiple mode: limit the number of dates.' },
  { name: 'numberOfMonths', type: '1 | 2', default: '1 (2 for range)', description: 'Months shown side by side.' },
  { name: 'events', type: 'CalendarEvent[]', description: 'Dots under dates, with labels read by screen readers.' },
  { name: 'showWeekNumbers', type: 'boolean', default: 'false', description: 'ISO week numbers column.' },
  { name: 'keepOpen', type: 'boolean', default: 'false', description: 'Keep the popover open after picking.' },
  { name: 'clearable / placeholder / size / invalid / disabled', type: '…', description: 'Same as other form controls (disabled turns the whole field off).' },
];

const dateApi = [
  { name: 'formatDate(date, pattern, locale?)', type: 'string', description: 'Formats with the tokens above.' },
  { name: 'parseDate(text, pattern)', type: 'Date | null', description: 'Parses numeric patterns; rejects impossible dates like 31/02.' },
  { name: 'addDays / addMonths / addYears', type: 'Date', description: 'Date arithmetic that keeps the time and clamps month ends.' },
  { name: 'startOfWeek / endOfWeek / monthGrid', type: 'Date / Date[]', description: 'Week and month helpers used by the calendar.' },
  { name: 'isoWeek(date)', type: 'number', description: 'ISO-8601 week number.' },
  { name: 'inRange / isDisabledDate', type: 'boolean', description: 'Range and restriction checks.' },
];

export const datePluginDocs: ComponentDoc[] = [
  {
    slug: 'date-picker',
    name: 'Date picker',
    category: 'Date and time',
    icon: 'calendar',
    description: 'Date field with a calendar popover: single date, date and time, multiple dates, range with presets, week, month and year. Typing is supported.',
    importCode: "import { DatePicker, MonthPicker, YearPicker, DEFAULT_RANGE_PRESETS } from '@/plugins/datepicker/Pickers';",
    source: 'src/plugins/datepicker/Pickers.tsx',
    keywords: ['datepicker', 'date range', 'calendar input', 'week picker', 'month picker', 'year picker', 'datetime'],
    examples: [
      {
        title: 'Single date',
        description: 'Type a date as dd/mm/yyyy or pick one. Today and Clear are in the footer.',
        render: () => <SingleDemo />,
        code: `const [date, setDate] = useState<Date | null>(new Date());

<Field label="Invoice date">
  <DatePicker value={date} onChange={setDate} />
</Field>`,
      },
      {
        title: 'Date range with presets',
        description: 'Two months side by side and quick ranges, including the Indian financial year (1 April to 31 March).',
        render: () => <RangeDemo />,
        code: `const [range, setRange] = useState<DateRange>({ start: null, end: null });

<DatePicker mode="range" value={range} onChange={setRange} presets={DEFAULT_RANGE_PRESETS} />`,
      },
      {
        title: 'Min, max and disabled dates',
        render: () => <RestrictedDemo />,
        code: `<DatePicker
  value={date}
  onChange={setDate}
  min={addDays(today, 1)}
  max={addDays(today, 30)}
  disabledDates={(d) => d.getDay() === 0 || d.getDay() === 6}
/>`,
      },
      {
        title: 'Date and time',
        render: () => <DateTimeDemo />,
        code: `<DatePicker value={value} onChange={setValue} showTime timeStep={15} />`,
      },
      {
        title: 'Multiple dates',
        render: () => <MultipleDemo />,
        code: `const [days, setDays] = useState<Date[]>([]);

<DatePicker mode="multiple" value={days} onChange={setDays} maxSelections={5} min={today} />`,
      },
      {
        title: 'Week, month and year pickers',
        render: () => <WeekMonthYearDemo />,
        code: `<DatePicker mode="week" value={week} onChange={setWeek} weekStartsOn={1} format="d MMM" />
<MonthPicker value={month} onChange={setMonth} />
<YearPicker value={year} onChange={setYear} />`,
      },
    ],
    props: dateProps,
    api: dateApi,
    a11y: [
      'The field has aria-haspopup="dialog" and aria-expanded; Arrow Down or the chevron button moves focus into the calendar.',
      'Escape closes the popover and returns focus to the field.',
      'Typed dates that cannot be parsed mark the field invalid (aria-invalid) instead of being silently dropped.',
      'Disabled dates are real disabled buttons, so they are skipped and announced.',
    ],
  },
  {
    slug: 'calendar',
    name: 'Calendar',
    category: 'Date and time',
    icon: 'calendar-days',
    description: 'Inline month calendar with single, multiple, range and week selection, event dots, week numbers, one or two months, and month and year views.',
    importCode: "import { Calendar } from '@/plugins/datepicker/Calendar';",
    source: 'src/plugins/datepicker/Calendar.tsx',
    keywords: ['inline calendar', 'event selector', 'month view'],
    examples: [
      {
        title: 'Inline calendar with events',
        description: 'Dots mark events. Click the month title to switch to months and years.',
        render: () => <InlineDemo />,
        code: `<Calendar
  value={date}
  onChange={setDate}
  showWeekNumbers
  events={[
    { date: dueDate, tone: 'danger', label: 'GST filing due' },
    { date: payday, tone: 'success', label: 'Payroll' },
  ]}
/>`,
      },
      {
        title: 'Range over two months',
        render: () => <InlineRangeDemo />,
        code: `<Calendar mode="range" value={range} onChange={setRange} numberOfMonths={2} min={today} />`,
      },
    ],
    props: dateProps.filter((p) => !['format', 'showTime', 'timeStep / use12Hours', 'presets', 'keepOpen', 'clearable / placeholder / size / invalid / disabled'].includes(p.name)),
    a11y: [
      'Each month is a role="grid" with column headers; days are buttons with full spoken dates and event labels.',
      'Arrow keys move by day and week (mirrored in RTL), PageUp/PageDown by month, Shift+PageUp/PageDown by year, Home/End to the week edges, Enter or Space selects.',
      'Only the focused day is in the tab order (roving tabindex).',
      'Today has aria-current="date".',
    ],
  },
  {
    slug: 'time-picker',
    name: 'Time picker',
    category: 'Date and time',
    icon: 'clock',
    description: 'Time field with typing and scrollable hour, minute and AM/PM columns, plus a start–end time range with validation.',
    importCode: "import { TimePicker, TimeRangePicker } from '@/plugins/datepicker/Pickers';",
    source: 'src/plugins/datepicker/Pickers.tsx',
    keywords: ['time range', 'clock', 'hours minutes'],
    examples: [
      {
        title: 'Time and time range',
        render: () => <TimeDemo />,
        code: `<TimePicker value={time} onChange={setTime} />
<TimeRangePicker value={hours} onChange={setHours} step={30} />`,
      },
    ],
    props: [
      { name: 'value / onChange', type: 'Date | null', description: 'Only the time of day is used.' },
      { name: 'step', type: 'number', default: '5', description: 'Minute step.' },
      { name: 'use12Hours', type: 'boolean', default: 'true', description: '12-hour clock with AM/PM.' },
      { name: 'showSeconds', type: 'boolean', default: 'false', description: 'Adds a seconds column.' },
      { name: 'minTime / maxTime', type: "'HH:mm'", description: 'Earliest and latest allowed time.' },
    ],
    a11y: ['Columns are listboxes with selected options marked by aria-selected.', 'Typed times such as 9:30 PM or 21:30 are accepted.', 'The range shows an alert when the end is not after the start.'],
  },
];
