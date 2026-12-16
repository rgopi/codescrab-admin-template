import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Avatar } from '@/components/data/Display';
import { Select } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { cn } from '@/utilities/cn';
import { day, DEPARTMENTS, EMPLOYEES, useTasks } from '../business/data';

const CAPACITY = 8;
// Sample leave: employee index → day offsets.
const LEAVE: Record<number, number[]> = { 3: [1, 2], 7: [0, 1, 2, 3, 4], 12: [6, 7], 15: [-1, 0], 20: [9, 10, 11] };
const HOLIDAYS: Record<string, string> = { [new Date(2026, 11, 25).toDateString()]: 'Christmas', [new Date(2027, 0, 1).toDateString()]: 'New Year' };

/** Team workload by day: hours of task work due, leave and holidays, for two weeks at a time. */
export default function TeamCalendarPage() {
  const tasks = useTasks();
  const [week, setWeek] = useState(0);
  const [dept, setDept] = useState('all');
  const monday = -((day(0).getDay() + 6) % 7) + week * 7;
  const days = Array.from({ length: 14 }, (_, i) => monday + i);
  const people = EMPLOYEES.map((e, i) => ({ ...e, i })).filter((e) => dept === 'all' || e.department === dept).slice(0, 16);

  // Spread each open task's estimate over the 3 days before it is due.
  const load = useMemo(() => {
    const m = new Map<string, number>();
    tasks.filter((t) => t.status !== 'done').forEach((t) => {
      for (let k = 0; k < 3; k++) {
        const key = `${t.assignee}|${t.dueIn - k}`;
        m.set(key, (m.get(key) ?? 0) + t.estimate / 3);
      }
    });
    return m;
  }, [tasks]);
  const due = (name: string, d: number) => tasks.filter((t) => t.assignee === name && t.dueIn === d && t.status !== 'done');

  return (
    <>
      <PageHeader title="Team calendar" description="Who is busy, free or away over the next two weeks." breadcrumbs={[{ label: 'Projects', to: '/projects/list' }, { label: 'Team calendar' }]} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1">
          <Button variant="ghost" icon="chevron-left" aria-label="Earlier" onClick={() => setWeek(week - 1)} />
          <Button variant="outline" tone="secondary" size="sm" onClick={() => setWeek(0)} disabled={week === 0}>This week</Button>
          <Button variant="ghost" icon="chevron-right" aria-label="Later" onClick={() => setWeek(week + 1)} />
        </div>
        <span className="text-sm font-medium text-fg">
          {day(days[0]!).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} – {day(days[13]!).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
        </span>
        <Select aria-label="Department" value={dept} onChange={(e) => setDept(e.target.value)} className="ms-auto w-48">
          <option value="all">All departments</option>
          {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
        </Select>
      </div>
      <div className="overflow-x-auto rounded-card border border-border bg-surface">
        <table className="w-full min-w-[60rem] table-fixed text-xs">
          <thead>
            <tr className="border-b border-border">
              <th className="sticky start-0 z-10 w-48 bg-surface px-3 py-2 text-start font-medium text-fg-muted">Person</th>
              {days.map((d) => {
                const date = day(d);
                const weekend = date.getDay() === 0 || date.getDay() === 6;
                return (
                  <th key={d} className={cn('px-1 py-2 text-center font-medium', d === 0 ? 'text-primary' : weekend ? 'text-fg-subtle' : 'text-fg-muted')}>
                    <span className="block">{date.toLocaleDateString('en-IN', { weekday: 'narrow' })}</span>
                    <span className={cn('mx-auto mt-0.5 grid size-6 place-items-center rounded-full', d === 0 && 'bg-primary text-on-primary')}>{date.getDate()}</span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {people.map((e) => (
              <tr key={e.id}>
                <th scope="row" className="sticky start-0 z-10 bg-surface px-3 py-2 text-start font-normal">
                  <span className="flex items-center gap-2">
                    <Avatar name={e.name} size="xs" />
                    <span className="min-w-0"><span className="block truncate font-medium text-fg">{e.name}</span><span className="block truncate text-fg-muted">{e.department}</span></span>
                  </span>
                </th>
                {days.map((d) => {
                  const date = day(d);
                  const weekend = date.getDay() === 0 || date.getDay() === 6;
                  const holiday = HOLIDAYS[date.toDateString()];
                  const leave = LEAVE[e.i]?.includes(d);
                  const h = Math.round(load.get(`${e.name}|${d}`) ?? 0);
                  const list = due(e.name, d);
                  return (
                    <td key={d} className={cn('h-12 border-s border-border p-0.5 align-top', weekend && 'bg-surface-muted/60', d === 0 && 'bg-primary-soft/30')}>
                      {holiday ? (
                        <span className="block h-full rounded bg-danger-soft px-1 py-0.5 text-[0.625rem] text-danger-soft-fg">{holiday}</span>
                      ) : leave ? (
                        <span className="block h-full rounded bg-warning-soft px-1 py-0.5 text-[0.625rem] text-warning-soft-fg">Leave</span>
                      ) : weekend ? null : h > 0 ? (
                        <span className={cn('block h-full rounded px-1 py-0.5', h > CAPACITY ? 'bg-danger/15 text-danger' : h > CAPACITY * 0.6 ? 'bg-info/20 text-fg' : 'bg-success/15 text-fg')} title={`${h} h planned${list.length ? `, due: ${list.map((t) => t.title).join(', ')}` : ''}`}>
                          <span className="font-semibold">{h}h</span>
                          {list[0] && <Link to={`/projects/task-details?id=${list[0].id}`} className="block truncate text-[0.625rem] text-fg-muted hover:text-link">{list[0].title}</Link>}
                        </span>
                      ) : null}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="mt-3 flex flex-wrap gap-4 text-xs text-fg-muted">
        <li className="flex items-center gap-1.5"><span className="size-3 rounded bg-success/15" />Light (under 5 h)</li>
        <li className="flex items-center gap-1.5"><span className="size-3 rounded bg-info/20" />Busy</li>
        <li className="flex items-center gap-1.5"><span className="size-3 rounded bg-danger/15" />Over {CAPACITY} h</li>
        <li className="flex items-center gap-1.5"><span className="size-3 rounded bg-warning-soft" />Leave</li>
        <li className="flex items-center gap-1.5"><span className="size-3 rounded bg-danger-soft" />Holiday</li>
      </ul>
    </>
  );
}
