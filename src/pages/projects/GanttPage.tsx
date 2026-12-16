import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Badge } from '@/components/feedback/Feedback';
import { Select } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { cn } from '@/utilities/cn';
import { day, PROJECT_TONE, useProjects, useTasks, type ProjectStatus } from '../business/data';
import { milestones, startIn } from './shared';

type Scale = 'week' | 'month' | 'quarter';
const DAY_PX: Record<Scale, number> = { week: 18, month: 6, quarter: 2.4 };
const BAR: Record<ProjectStatus, string> = { Planning: 'bg-fg-subtle', 'In progress': 'bg-info', 'On hold': 'bg-warning', Completed: 'bg-success', 'At risk': 'bg-danger' };

/** Custom Gantt chart built with CSS: one row per project, bars from start to due, milestones as diamonds. */
export default function GanttPage() {
  const projects = useProjects();
  const tasks = useTasks();
  const [scale, setScale] = useState<Scale>('month');
  const [status, setStatus] = useState<'All' | ProjectStatus>('All');
  const [open, setOpen] = useState<string[]>([]);
  const rows = projects.filter((p) => status === 'All' || p.status === status);
  const from = Math.min(-30, ...rows.map(startIn)) - 7;
  const to = Math.max(60, ...rows.map((p) => p.dueIn)) + 14;
  const px = DAY_PX[scale];
  const width = (to - from) * px;
  const x = (offset: number) => (offset - from) * px;
  const scroller = useRef<HTMLDivElement>(null);
  // Start with today about a quarter of the way in, instead of months in the past.
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = Math.max(0, (0 - from) * px - el.clientWidth / 4);
  }, [from, px]);

  // Header ticks: months, plus week starts when zoomed in.
  const ticks = useMemo(() => {
    const out: { at: number; label: string; major: boolean }[] = [];
    for (let i = from; i <= to; i++) {
      const d = day(i);
      if (d.getDate() === 1) out.push({ at: i, label: d.toLocaleDateString('en-IN', { month: 'short', year: scale === 'quarter' || d.getMonth() === 0 ? '2-digit' : undefined }), major: true });
      else if (scale === 'week' && d.getDay() === 1) out.push({ at: i, label: String(d.getDate()), major: false });
    }
    return out;
  }, [from, to, scale]);

  return (
    <>
      <PageHeader title="Gantt chart" description="Project schedules side by side. Click a project to see its tasks." breadcrumbs={[{ label: 'Projects', to: '/projects/list' }, { label: 'Gantt chart' }]} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SegmentedControl label="Zoom" value={scale} onChange={setScale} options={[{ value: 'week', label: 'Weeks' }, { value: 'month', label: 'Months' }, { value: 'quarter', label: 'Quarters' }]} />
        <Select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="w-40">
          <option>All</option>
          {Object.keys(PROJECT_TONE).map((s) => <option key={s}>{s}</option>)}
        </Select>
        <ul className="ms-auto flex flex-wrap gap-3 text-xs text-fg-muted">
          {Object.entries(BAR).map(([k, c]) => <li key={k} className="flex items-center gap-1.5"><span className={cn('h-2 w-4 rounded-sm', c)} />{k}</li>)}
          <li className="flex items-center gap-1.5"><span className="size-2 rotate-45 bg-fg" />Milestone</li>
        </ul>
      </div>
      <div className="flex overflow-hidden rounded-card border border-border bg-surface">
        <div className="w-40 shrink-0 border-e border-border sm:w-60">
          <div className="flex h-10 items-center border-b border-border px-3 text-xs font-medium text-fg-muted">Project</div>
          {rows.map((p) => (
            <div key={p.id}>
              <button type="button" aria-expanded={open.includes(p.id)} onClick={() => setOpen((o) => (o.includes(p.id) ? o.filter((y) => y !== p.id) : [...o, p.id]))} className="flex h-11 w-full items-center gap-2 border-b border-border px-3 text-start text-sm hover:bg-surface-muted">
                <span className={cn('text-xs text-fg-muted transition-transform', open.includes(p.id) && 'rotate-90')}>▸</span>
                <span className="min-w-0 flex-1 truncate font-medium text-fg">{p.name}</span>
              </button>
              {open.includes(p.id) &&
                tasks.filter((t) => t.projectId === p.id).map((t) => (
                  <Link key={t.id} to={`/projects/task-details?id=${t.id}`} className="flex h-8 items-center truncate border-b border-border ps-8 pe-3 text-xs text-fg-muted hover:text-link">{t.title}</Link>
                ))}
            </div>
          ))}
        </div>
        <div ref={scroller} className="min-w-0 flex-1 overflow-x-auto">
          <div className="relative" style={{ width }}>
            <div className="relative h-10 border-b border-border">
              {ticks.map((t) => (
                <span key={t.at} className={cn('absolute top-0 h-full border-s ps-1 pt-3 text-xs whitespace-nowrap', t.major ? 'border-border font-medium text-fg' : 'border-border/50 text-fg-subtle')} style={{ left: x(t.at) }}>{t.label}</span>
              ))}
            </div>
            <div className="pointer-events-none absolute top-0 bottom-0 z-10 w-0.5 bg-danger" style={{ left: x(0) }} aria-hidden="true">
              <span className="absolute top-1 -translate-x-1/2 rounded bg-danger px-1 text-[0.625rem] font-semibold text-on-primary">Today</span>
            </div>
            {rows.map((p) => {
              const s = startIn(p);
              const w = Math.max(px * 2, (p.dueIn - s) * px);
              return (
                <div key={p.id}>
                  <div className="relative h-11 border-b border-border">
                    <div className="absolute top-2.5 h-6 overflow-hidden rounded-control bg-surface-muted" style={{ left: x(s), width: w }} title={`${p.name}: ${p.start} to ${p.due}, ${p.progress}% done`}>
                      <span className={cn('absolute inset-0 opacity-35', BAR[p.status])} />
                      <div className={cn('relative h-full', BAR[p.status])} style={{ width: `${p.progress}%` }} />
                      <span className="absolute inset-0 flex items-center px-2 text-xs font-medium whitespace-nowrap text-on-primary [text-shadow:0_1px_1px_rgb(0_0_0/0.35)]">{w > 80 ? `${p.progress}%` : ''}</span>
                    </div>
                    {milestones(p).slice(1, -1).map((m) => (
                      <span key={m.id} title={`${m.title} · ${day(m.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`} className={cn('absolute top-[1.05rem] size-2.5 rotate-45 border border-surface', m.done ? 'bg-success' : 'bg-fg')} style={{ left: x(m.at) - 5 }} />
                    ))}
                  </div>
                  {open.includes(p.id) &&
                    tasks.filter((t) => t.projectId === p.id).map((t) => {
                      const end = t.dueIn;
                      const st = end - Math.max(1, Math.round(t.estimate / 2));
                      return (
                        <div key={t.id} className="relative h-8 border-b border-border bg-surface-muted/40">
                          <div className={cn('absolute top-2 h-4 rounded-sm', t.status === 'done' ? 'bg-success/60' : end < 0 ? 'bg-danger/70' : 'bg-primary/70')} style={{ left: x(st), width: Math.max(px, (end - st) * px) }} title={t.title} />
                        </div>
                      );
                    })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <p className="mt-3 text-xs text-fg-muted">The filled part of each bar shows progress. <Badge size="sm" tone="danger">Red line</Badge> marks today.</p>
    </>
  );
}
