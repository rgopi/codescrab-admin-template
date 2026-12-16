import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { buttonClass } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { StatCard } from '@/components/cards/Card';
import { AvatarGroup } from '@/components/data/Display';
import { Badge, EmptyState, Progress } from '@/components/feedback/Feedback';
import { Input, Select } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { inrShort } from '../dashboards/kit';
import { dueLabel, PROJECT_TONE, useProjects, useTasks, type ProjectStatus } from '../business/data';
import { teamOf } from './shared';

type Sort = 'due' | 'progress' | 'name' | 'budget';

export default function ProjectListPage() {
  const projects = useProjects();
  const tasks = useTasks();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'All' | ProjectStatus>('All');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<Sort>('due');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return projects
      .filter((p) => (status === 'All' || p.status === status) && (!t || `${p.name} ${p.client} ${p.manager}`.toLowerCase().includes(t)))
      .sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : sort === 'progress' ? b.progress - a.progress : sort === 'budget' ? b.budget - a.budget : a.dueIn - b.dueIn));
  }, [projects, status, q, sort]);
  const open = (id: string) => tasks.filter((t) => t.projectId === id && t.status !== 'done').length;
  const active = projects.filter((p) => p.status !== 'Completed');

  return (
    <>
      <PageHeader title="Projects" description="Every project with its progress, team, budget and deadline." breadcrumbs={[{ label: 'Projects' }, { label: 'Project list' }]} actions={<Link to="/business/projects" className={buttonClass({})}><Icon name="plus" size={16} /> New project</Link>} />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Active projects" value={String(active.length)} icon="briefcase" tone="primary" />
        <StatCard label="At risk" value={String(projects.filter((p) => p.status === 'At risk').length)} icon="alert-triangle" tone="danger" />
        <StatCard label="Due in 30 days" value={String(active.filter((p) => p.dueIn >= 0 && p.dueIn <= 30).length)} icon="calendar" tone="warning" />
        <StatCard label="Budget in play" value={inrShort(active.reduce((a, p) => a + p.budget, 0))} icon="wallet" tone="success" />
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Input icon="search" aria-label="Search projects" placeholder="Search projects" value={q} onChange={(e) => setQ(e.target.value)} className="min-w-0 flex-1 sm:max-w-xs" />
        <Select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="w-40">
          <option>All</option>
          {Object.keys(PROJECT_TONE).map((s) => <option key={s}>{s}</option>)}
        </Select>
        <Select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="w-44">
          <option value="due">Sort: due date</option>
          <option value="progress">Sort: progress</option>
          <option value="budget">Sort: budget</option>
          <option value="name">Sort: name</option>
        </Select>
        <span className="ms-auto">
          <SegmentedControl label="View" value={view} onChange={setView} options={[{ value: 'grid', label: 'Grid', icon: 'grid' }, { value: 'list', label: 'List', icon: 'list' }]} />
        </span>
      </div>
      {list.length === 0 ? (
        <EmptyState icon="briefcase" title="No projects found" description="Try another status or search." />
      ) : view === 'grid' ? (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => (
            <article key={p.id} className="flex flex-col rounded-card border border-border bg-surface p-5 transition-shadow hover:shadow-md">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-control bg-primary-soft text-sm font-semibold text-primary-soft-fg">{p.name.split(' ').slice(0, 2).map((w) => w[0]).join('')}</span>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-semibold text-fg"><Link to={`/projects/details?id=${p.id}`} className="hover:text-link">{p.name}</Link></h2>
                  <p className="truncate text-sm text-fg-muted">{p.client}</p>
                </div>
                <Badge size="sm" tone={PROJECT_TONE[p.status]}>{p.status}</Badge>
              </div>
              <p className="mt-3 line-clamp-2 text-sm text-fg-muted">{p.description}</p>
              <div className="mt-4">
                <div className="mb-1.5 flex justify-between text-xs text-fg-muted"><span>Progress</span><span className="tabular-nums">{p.progress}%</span></div>
                <Progress value={p.progress} size="sm" tone={p.status === 'At risk' ? 'danger' : p.progress === 100 ? 'success' : 'primary'} />
              </div>
              <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-control bg-surface-muted p-2"><dt className="text-fg-muted">Open tasks</dt><dd className="mt-0.5 font-semibold text-fg">{open(p.id)}</dd></div>
                <div className="rounded-control bg-surface-muted p-2"><dt className="text-fg-muted">Budget</dt><dd className="mt-0.5 font-semibold text-fg">{inrShort(p.budget)}</dd></div>
                <div className="rounded-control bg-surface-muted p-2"><dt className="text-fg-muted">Due</dt><dd className={cn('mt-0.5 font-semibold', p.dueIn < 0 && p.status !== 'Completed' ? 'text-danger' : 'text-fg')}>{p.status === 'Completed' ? 'Done' : dueLabel(p.dueIn)}</dd></div>
              </dl>
              <div className="mt-auto flex items-center justify-between pt-4">
                <AvatarGroup people={teamOf(p).map((name) => ({ name }))} max={4} size="sm" />
                <Link to={`/projects/details?id=${p.id}`} className="text-sm font-medium text-link hover:underline">Open</Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-card border border-border bg-surface">
          <table className="w-full min-w-[48rem] text-sm">
            <thead className="border-b border-border text-start text-xs text-fg-muted">
              <tr>
                <th className="px-4 py-3 text-start font-medium">Project</th>
                <th className="px-4 py-3 text-start font-medium">Team</th>
                <th className="px-4 py-3 text-start font-medium">Progress</th>
                <th className="px-4 py-3 text-end font-medium">Budget used</th>
                <th className="px-4 py-3 text-start font-medium">Due</th>
                <th className="px-4 py-3 text-start font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {list.map((p) => (
                <tr key={p.id} className="cursor-pointer hover:bg-surface-muted" onClick={() => navigate(`/projects/details?id=${p.id}`)}>
                  <td className="px-4 py-3"><p className="font-medium text-fg">{p.name}</p><p className="text-xs text-fg-muted">{p.client}</p></td>
                  <td className="px-4 py-3"><AvatarGroup people={teamOf(p).map((name) => ({ name }))} max={3} size="xs" /></td>
                  <td className="w-40 px-4 py-3"><Progress value={p.progress} size="sm" showValue /></td>
                  <td className={cn('px-4 py-3 text-end tabular-nums', p.spent > p.budget ? 'text-danger' : 'text-fg')}>{Math.round((p.spent / p.budget) * 100)}%</td>
                  <td className="whitespace-nowrap px-4 py-3 text-fg-muted">{p.due}</td>
                  <td className="px-4 py-3"><Badge size="sm" tone={PROJECT_TONE[p.status]}>{p.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
