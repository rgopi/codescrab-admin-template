import { useMemo, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { useToast } from '@/components/feedback/Toast';
import { Select } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { downloadFile, toCsv } from '@/plugins/datatable/exporters';
import { cn } from '@/utilities/cn';
import { softStatic } from '@/utilities/tones';
import { useStore } from '@/utilities/store';
import { day, DEPARTMENTS, EMPLOYEES, isoDate } from '../business/data';
import { num } from '../dashboards/kit';
import { statGrid } from '../ecommerce/shared';
import { isWeekend, leaves, markEdits, markOf, MARKS, type Mark } from './data';

const NEXT: Mark[] = ['P', 'R', 'H', 'L', 'A'];

export default function AttendancePage() {
  const edits = useStore(markEdits);
  const allLeaves = useStore(leaves);
  const toast = useToast();
  const today = day(0);
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [dept, setDept] = useState('');
  const [clock, setClock] = useState<{ in?: Date; out?: Date }>({});
  const people = dept ? EMPLOYEES.filter((e) => e.department === dept) : EMPLOYEES;
  const days = useMemo(() => Array.from({ length: new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate() }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)), [month]);
  const now = people.map((e) => markOf(e.id, today, edits, allLeaves));
  const count = (...m: Mark[]) => now.filter((x) => x && m.includes(x)).length;
  const time = (d?: Date) => d?.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  const monthName = month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const isNow = month.getFullYear() === today.getFullYear() && month.getMonth() === today.getMonth();
  const go = (n: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));

  return (
    <>
      <PageHeader
        title="Attendance"
        description="Click a day to change it. Approved leave is filled in for you."
        actions={
          <Button variant="outline" icon="download" onClick={() => downloadFile(`attendance-${isoDate(month).slice(0, 7)}.csv`, toCsv(people, [{ header: 'Employee', value: (e) => e.name }, { header: 'Department', value: (e) => e.department }, ...days.map((d) => ({ header: String(d.getDate()), value: (e: (typeof people)[number]) => markOf(e.id, d, edits, allLeaves) ?? '' }))]), 'text/csv')}>
            Export CSV
          </Button>
        }
      />
      <div className={statGrid}>
        <StatCard label="Present today" value={num(count('P', 'H'))} changeLabel={`of ${num(people.length)} people`} icon="user-check" tone="success" />
        <StatCard label="Remote today" value={num(count('R'))} changeLabel="Working from home" icon="home" tone="info" />
        <StatCard label="Away today" value={num(count('L', 'A'))} changeLabel={isWeekend(today) ? 'It is the weekend' : 'On leave or absent'} icon="calendar" tone="warning" />
        <div className="flex flex-col justify-between gap-3 rounded-card border border-border bg-surface p-5">
          <div>
            <p className="text-sm text-fg-muted">Your day</p>
            <p className="font-semibold text-fg">{clock.out ? `${time(clock.in)} to ${time(clock.out)}` : clock.in ? `Working since ${time(clock.in)}` : 'Not started'}</p>
          </div>
          <Button size="sm" icon={clock.in ? 'log-out' : 'log-in'} variant={clock.in ? 'outline' : 'solid'} disabled={!!clock.out} onClick={() => { const d = new Date(); setClock((c) => (c.in ? { ...c, out: d } : { in: d })); toast.success(clock.in ? 'You are clocked out' : 'You are clocked in', time(d)); }}>
            {clock.in ? 'Clock out' : 'Clock in'}
          </Button>
        </div>
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Button variant="outline" icon="chevron-left" iconOnly aria-label="Previous month" className="rtl:-scale-x-100" onClick={() => go(-1)} />
        <p aria-live="polite" className="min-w-36 text-center font-medium text-fg">{monthName}</p>
        <Button variant="outline" icon="chevron-right" iconOnly aria-label="Next month" className="rtl:-scale-x-100" disabled={isNow} onClick={() => go(1)} />
        <Select aria-label="Department" value={dept} onChange={(e) => setDept(e.target.value)} className="w-44"><option value="">All departments</option>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}</Select>
        <ul className="ms-auto flex flex-wrap gap-3 text-xs text-fg-muted">{NEXT.map((m) => <li key={m} className="flex items-center gap-1.5"><span className={cn('grid size-5 place-items-center rounded font-semibold', softStatic[MARKS[m].tone])}>{m}</span>{MARKS[m].label}</li>)}</ul>
      </div>
      <div className="max-h-[36rem] overflow-auto rounded-card border border-border bg-surface" tabIndex={0} role="region" aria-label={`Attendance for ${monthName}`}>
        <table className="w-full border-separate border-spacing-0 text-sm">
          <thead>
            <tr>
              <th scope="col" className="sticky start-0 top-0 z-20 min-w-40 border-e border-b border-border bg-surface-muted px-3 py-2 text-start font-medium">Employee</th>
              {days.map((d) => (
                <th key={+d} scope="col" className={cn('sticky top-0 z-10 border-b border-border bg-surface-muted px-1 py-1.5 text-center text-xs font-medium', +d === +today ? 'text-primary-soft-fg' : 'text-fg-muted')}>
                  {d.getDate()}<span className="block font-normal">{d.toLocaleDateString('en-IN', { weekday: 'narrow' })}</span>
                </th>
              ))}
              <th scope="col" className="sticky top-0 z-10 border-b border-border bg-surface-muted px-3 py-2 text-end font-medium">Days</th>
            </tr>
          </thead>
          <tbody>
            {people.map((e) => {
              const marks = days.map((d) => markOf(e.id, d, edits, allLeaves));
              return (
                <tr key={e.id}>
                  <th scope="row" className="sticky start-0 z-10 border-e border-b border-border bg-surface px-3 py-1.5 text-start font-normal"><span className="block truncate font-medium text-fg">{e.name}</span><span className="block text-xs text-fg-muted">{e.department}</span></th>
                  {days.map((d, i) => {
                    const m = marks[i];
                    const text = `${e.name}, ${d.getDate()} ${monthName}: ${m ? MARKS[m].label : isWeekend(d) ? 'weekend' : 'not marked'}`;
                    return (
                      <td key={+d} className={cn('border-b border-border p-0.5 text-center', isWeekend(d) && 'bg-surface-muted/60')}>
                        {d > today ? null : (
                          <button type="button" title={text} aria-label={text} onClick={() => markEdits.set((x) => ({ ...x, [`${e.id}:${isoDate(d)}`]: NEXT[(NEXT.indexOf(m ?? 'A') + 1) % NEXT.length]! }))} className={cn('grid size-7 place-items-center rounded text-xs font-semibold', m ? softStatic[MARKS[m].tone] : 'text-fg-subtle hover:bg-surface-muted')}>
                            {m ?? '·'}
                          </button>
                        )}
                      </td>
                    );
                  })}
                  <td className="border-b border-border px-3 text-end font-medium tabular-nums">{marks.reduce((n, m) => n + (m === 'P' || m === 'R' ? 1 : m === 'H' ? 0.5 : 0), 0)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
