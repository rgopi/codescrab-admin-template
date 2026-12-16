import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/feedback/Feedback';
import { Select } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { day, dueLabel, useProjects } from '../business/data';
import { milestones, ProjectProgress } from './shared';

/** Milestones of every project in date order, grouped by month, with today marked. */
export default function ProjectTimelinePage() {
  const projects = useProjects();
  const [pid, setPid] = useState('all');
  const [show, setShow] = useState<'upcoming' | 'all'>('upcoming');
  const items = useMemo(
    () =>
      projects
        .filter((p) => pid === 'all' || p.id === pid)
        .flatMap((p) => milestones(p).map((m) => ({ ...m, project: p })))
        .filter((m) => show === 'all' || m.at >= -14)
        .sort((a, b) => a.at - b.at),
    [projects, pid, show],
  );
  const months = [...new Set(items.map((m) => day(m.at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })))];
  const selected = projects.find((p) => p.id === pid);

  return (
    <>
      <PageHeader title="Project timeline" description="Milestones across projects, month by month." breadcrumbs={[{ label: 'Projects', to: '/projects/list' }, { label: 'Project timeline' }]} />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Select aria-label="Project" value={pid} onChange={(e) => setPid(e.target.value)} className="w-64">
          <option value="all">All projects</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
        <Select aria-label="Show" value={show} onChange={(e) => setShow(e.target.value as typeof show)} className="w-48">
          <option value="upcoming">Recent and upcoming</option>
          <option value="all">Whole history</option>
        </Select>
        {selected && <ProjectProgress p={selected} className="w-full sm:ms-auto sm:w-64" />}
      </div>
      <div className="max-w-3xl">
        {months.map((month) => (
          <section key={month} className="mb-8" aria-labelledby={`m-${month}`}>
            <h2 id={`m-${month}`} className="sticky top-16 z-10 mb-3 bg-page py-1 text-sm font-semibold text-fg">{month}</h2>
            <ol className="relative ms-3 border-s-2 border-border">
              {items
                .filter((m) => day(m.at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) === month)
                .map((m) => {
                  const late = !m.done && m.at < 0;
                  return (
                    <li key={m.id} className="relative mb-4 ps-6 last:mb-0">
                      <span className={cn('absolute -start-[0.6875rem] top-3 grid size-5 place-items-center rounded-full ring-4 ring-page', m.done ? 'bg-success text-on-primary' : late ? 'bg-danger text-on-primary' : m.at <= 14 ? 'bg-primary text-on-primary' : 'bg-surface-muted text-fg-muted')}>
                        <Icon name={m.done ? 'check' : late ? 'alert-triangle' : 'flag'} size={11} />
                      </span>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-card border border-border bg-surface px-4 py-3">
                        <span className="w-14 shrink-0 text-xs font-semibold text-fg-muted uppercase">{day(m.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium text-fg">{m.title}</span>
                          <Link to={`/projects/details?id=${m.project.id}`} className="block truncate text-xs text-fg-muted hover:text-link">{m.project.name}</Link>
                        </span>
                        <Badge size="sm" tone={m.done ? 'success' : late ? 'danger' : 'secondary'} variant={m.done || late ? 'soft' : 'outline'}>
                          {m.done ? 'Done' : late ? `Late, ${dueLabel(m.at).toLowerCase()}` : dueLabel(m.at)}
                        </Badge>
                      </div>
                    </li>
                  );
                })}
            </ol>
          </section>
        ))}
        {items.length === 0 && <p className="text-sm text-fg-muted">No milestones in this range.</p>}
      </div>
    </>
  );
}
