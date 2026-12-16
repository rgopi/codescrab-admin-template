import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, buttonClass } from '@/components/buttons/Button';
import { Card, StatCard } from '@/components/cards/Card';
import { Avatar, Timeline } from '@/components/data/Display';
import { Badge, Progress, ProgressRing } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Input, Select } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Tabs } from '@/components/navigation/Tabs';
import { Icon } from '@/icons/Icon';
import { fileIcon } from '@/plugins/filemanager/FileManager';
import { cn } from '@/utilities/cn';
import { inr } from '../dashboards/kit';
import { biz, dueLabel, PROJECT_TONE, TASK_STATUS, useProjects, useTasks, type ProjectStatus, type TaskStatus } from '../business/data';
import { milestones, PRIORITY_TONE, shortDate, taskStats, teamOf } from './shared';

const FILES = [
  ['Project brief.pdf', '1.2 MB', 'Gopi Ram'],
  ['Budget.xlsx', '220 KB', 'Rohan Mehta'],
  ['Design mock-ups.fig', '14 MB', 'Meera Iyer'],
  ['Vendor quotes.zip', '6.8 MB', 'Kabir Singh'],
] as const;

export default function ProjectDetailsPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const projects = useProjects();
  const allTasks = useTasks();
  const p = projects.find((x) => x.id === params.get('id')) ?? projects[0]!;
  const tasks = allTasks.filter((t) => t.projectId === p.id);
  const s = taskStats(tasks);
  const ms = milestones(p);
  const team = teamOf(p);
  const [quick, setQuick] = useState('');
  const idx = projects.findIndex((x) => x.id === p.id);
  const over = p.spent > p.budget;

  const overview = (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="grid min-w-0 gap-6">
        <Card title="About this project">
          <p className="text-sm text-fg">{p.description}</p>
          <dl className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
            {[['Client', p.client], ['Manager', p.manager], ['Start', p.start], ['Due', p.due]].map(([k, v]) => (
              <div key={k}><dt className="text-fg-muted">{k}</dt><dd className="mt-0.5 font-medium text-fg">{v}</dd></div>
            ))}
          </dl>
        </Card>
        <Card title="Milestones">
          <ol className="relative grid gap-4 sm:grid-cols-6 sm:gap-2">
            {ms.map((m, i) => (
              <li key={m.id} className="flex items-center gap-3 sm:flex-col sm:text-center">
                <span className={cn('grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold', m.done ? 'bg-success text-on-primary' : m.at < 0 ? 'bg-danger-soft text-danger-soft-fg' : 'bg-surface-muted text-fg-muted')}>
                  {m.done ? <Icon name="check" size={14} /> : i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-fg">{m.title}</span>
                  <span className="text-xs text-fg-muted">{shortDate(m.at)}</span>
                </span>
              </li>
            ))}
          </ol>
        </Card>
        <Card title="Recent activity">
          <Timeline
            events={[
              { id: '1', title: `${team[1] ?? p.manager} completed “${tasks.find((t) => t.status === 'done')?.title ?? 'Kick-off notes'}”`, time: '2 hours ago', icon: 'check', tone: 'success' },
              { id: '2', title: `${p.manager} updated the budget`, time: 'Yesterday', icon: 'wallet', tone: 'warning' },
              { id: '3', title: 'Design mock-ups.fig uploaded', time: '3 days ago', icon: 'upload', tone: 'info' },
              { id: '4', title: 'Project created', time: p.start, icon: 'flag', tone: 'primary' },
            ]}
          />
        </Card>
      </div>
      <div className="grid content-start gap-6">
        <Card title="Budget">
          <div className="flex items-center gap-4">
            <ProgressRing value={Math.min(100, (p.spent / p.budget) * 100)} tone={over ? 'danger' : 'primary'} label="Budget used">
              <span className="text-sm font-semibold">{Math.round((p.spent / p.budget) * 100)}%</span>
            </ProgressRing>
            <dl className="text-sm">
              <dt className="text-fg-muted">Spent</dt><dd className={cn('font-semibold', over ? 'text-danger' : 'text-fg')}>{inr(p.spent)}</dd>
              <dt className="mt-1 text-fg-muted">of</dt><dd className="font-semibold text-fg">{inr(p.budget)}</dd>
            </dl>
          </div>
          {over && <p className="mt-3 text-sm text-danger">Over budget by {inr(p.spent - p.budget)}.</p>}
        </Card>
        <Card title={`Team (${team.length})`}>
          <ul className="space-y-3">
            {team.map((n) => (
              <li key={n} className="flex items-center gap-3 text-sm">
                <Avatar name={n} size="sm" />
                <span className="flex-1 text-fg">{n}</span>
                <span className="text-xs text-fg-muted">{n === p.manager ? 'Manager' : `${tasks.filter((t) => t.assignee === n && t.status !== 'done').length} open`}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );

  const taskTab = (
    <Card flush>
      <form
        className="flex gap-2 border-b border-border p-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!quick.trim()) return;
          biz.saveTask({ id: biz.newId('tk'), title: quick.trim(), projectId: p.id, assignee: 'Gopi Ram', status: 'todo', priority: 'medium', dueIn: 7, estimate: 2, labels: ['Ops'] });
          setQuick('');
          toast.success('Task added');
        }}
      >
        <Input aria-label="New task" placeholder="Add a task and press Enter" value={quick} onChange={(e) => setQuick(e.target.value)} className="flex-1" />
        <Button type="submit" icon="plus" disabled={!quick.trim()}>Add</Button>
      </form>
      <ul className="divide-y divide-border">
        {tasks.map((t) => (
          <li key={t.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
            <input type="checkbox" aria-label={`Mark ${t.title} done`} checked={t.status === 'done'} onChange={(e) => biz.saveTask({ ...t, status: e.target.checked ? 'done' : 'todo' })} className="size-4 accent-primary" />
            <Link to={`/projects/task-details?id=${t.id}`} className={cn('min-w-0 flex-1 truncate text-sm', t.status === 'done' ? 'text-fg-muted line-through' : 'font-medium text-fg hover:text-link')}>{t.title}</Link>
            <Badge size="sm" tone={PRIORITY_TONE[t.priority]}>{t.priority}</Badge>
            <Select size="sm" aria-label="Status" value={t.status} onChange={(e) => biz.saveTask({ ...t, status: e.target.value as TaskStatus })} className="w-32">
              {Object.entries(TASK_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
            <Avatar name={t.assignee} size="xs" />
            <span className={cn('w-24 text-end text-xs', t.dueIn < 0 && t.status !== 'done' ? 'text-danger' : 'text-fg-muted')}>{dueLabel(t.dueIn)}</span>
          </li>
        ))}
        {tasks.length === 0 && <li className="p-6 text-center text-sm text-fg-muted">No tasks yet.</li>}
      </ul>
    </Card>
  );

  const files = (
    <Card flush>
      <ul className="divide-y divide-border">
        {FILES.map(([name, size, by]) => (
          <li key={name} className="flex items-center gap-3 px-4 py-3 text-sm">
            <Icon name={fileIcon({ type: 'file', name })} size={22} className="text-primary" />
            <span className="min-w-0 flex-1"><span className="block truncate font-medium text-fg">{name}</span><span className="text-xs text-fg-muted">{size} · {by}</span></span>
            <Button size="sm" variant="ghost" icon="download" aria-label={`Download ${name}`} onClick={() => toast.info(`Downloading ${name}`, 'Connect your storage to download files.')} />
          </li>
        ))}
      </ul>
    </Card>
  );

  return (
    <>
      <PageHeader
        title={p.name}
        description={`${p.client} · managed by ${p.manager}`}
        breadcrumbs={[{ label: 'Projects', to: '/projects/list' }, { label: p.name }]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Select aria-label="Project status" value={p.status} onChange={(e) => { biz.saveProject({ ...p, status: e.target.value as ProjectStatus }); toast.success(`Status set to ${e.target.value}`); }} className="w-36">
              {Object.keys(PROJECT_TONE).map((x) => <option key={x}>{x}</option>)}
            </Select>
            <Link to={`/projects/kanban?project=${p.id}`} className={buttonClass({ variant: 'outline', tone: 'secondary' })}><Icon name="layout-columns" size={16} /> Board</Link>
            <Button variant="ghost" icon="chevron-left" aria-label="Previous project" disabled={idx <= 0} onClick={() => navigate(`/projects/details?id=${projects[idx - 1]!.id}`)} />
            <Button variant="ghost" icon="chevron-right" aria-label="Next project" disabled={idx >= projects.length - 1} onClick={() => navigate(`/projects/details?id=${projects[idx + 1]!.id}`)} />
          </div>
        }
      />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Progress" value={`${p.progress}%`} icon="trending-up" tone="primary" changeLabel={p.status} />
        <StatCard label="Tasks done" value={`${s.done} / ${s.total}`} icon="check-circle" tone="success" />
        <StatCard label="Overdue tasks" value={String(s.overdue)} icon="alert-triangle" tone={s.overdue ? 'danger' : 'success'} />
        <StatCard label={p.status === 'Completed' ? 'Finished' : 'Due'} value={p.status === 'Completed' ? p.due : dueLabel(p.dueIn)} icon="calendar" tone="warning" />
      </div>
      <Progress value={s.total ? (s.done / s.total) * 100 : 0} size="sm" className="mb-6" label="Tasks done" />
      <Tabs
        tabs={[
          { id: 'overview', label: 'Overview', icon: 'grid', content: overview },
          { id: 'tasks', label: 'Tasks', icon: 'check-square', badge: s.total - s.done, content: taskTab },
          { id: 'files', label: 'Files', icon: 'folder', badge: FILES.length, content: files },
        ]}
        panelClassName="pt-6"
      />
    </>
  );
}
