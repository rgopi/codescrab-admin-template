import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Avatar } from '@/components/data/Display';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Input, Select } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { biz, dueLabel, TASK_STATUS, useProjects, useTasks, type Task, type TaskStatus } from '../business/data';
import { PRIORITY_TONE, STATUS_TONE } from './shared';

type GroupBy = 'status' | 'due' | 'project' | 'assignee';
const PRIORITY_ORDER = { urgent: 0, high: 1, medium: 2, low: 3 };
const dueGroup = (t: Task) => (t.status === 'done' ? 'Done' : t.dueIn < 0 ? 'Overdue' : t.dueIn === 0 ? 'Today' : t.dueIn <= 7 ? 'This week' : 'Later');
const DUE_ORDER = ['Overdue', 'Today', 'This week', 'Later', 'Done'];

export default function ProjectTasksPage() {
  const projects = useProjects();
  const tasks = useTasks();
  const toast = useToast();
  const [group, setGroup] = useState<GroupBy>('due');
  const [q, setQ] = useState('');
  const [mine, setMine] = useState(false);
  const [hideDone, setHideDone] = useState(false);
  const [closed, setClosed] = useState<string[]>(['Done']);
  const [quick, setQuick] = useState<{ key: string; title: string } | null>(null);
  const pname = (id: string) => projects.find((p) => p.id === id)?.name ?? '—';

  const groups = useMemo(() => {
    const t = q.trim().toLowerCase();
    const list = tasks
      .filter((x) => (!mine || x.assignee === 'Gopi Ram') && (!hideDone || x.status !== 'done') && (!t || `${x.title} ${pname(x.projectId)} ${x.assignee}`.toLowerCase().includes(t)))
      .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || a.dueIn - b.dueIn);
    const key = (x: Task) => (group === 'status' ? TASK_STATUS[x.status] : group === 'due' ? dueGroup(x) : group === 'project' ? pname(x.projectId) : x.assignee);
    const order = group === 'status' ? Object.values(TASK_STATUS) : group === 'due' ? DUE_ORDER : [...new Set(list.map(key))].sort();
    return order.map((k) => ({ key: k, items: list.filter((x) => key(x) === k) })).filter((g) => g.items.length || (group === 'status' && !hideDone));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasks, projects, group, q, mine, hideDone]);
  const toggle = (k: string) => setClosed((c) => (c.includes(k) ? c.filter((x) => x !== k) : [...c, k]));
  const add = (k: string, title: string) => {
    const status: TaskStatus = group === 'status' ? ((Object.entries(TASK_STATUS).find(([, v]) => v === k)?.[0] as TaskStatus) ?? 'todo') : 'todo';
    const projectId = group === 'project' ? (projects.find((p) => p.name === k)?.id ?? projects[0]!.id) : projects[0]!.id;
    biz.saveTask({ id: biz.newId('tk'), title, projectId, assignee: group === 'assignee' ? k : 'Gopi Ram', status, priority: 'medium', dueIn: k === 'Today' ? 0 : k === 'Overdue' ? -1 : 7, estimate: 2, labels: ['Ops'] });
    toast.success('Task added', title);
  };

  return (
    <>
      <PageHeader title="Task list" description="All tasks grouped the way you like. Tick a task to finish it." breadcrumbs={[{ label: 'Projects', to: '/projects/list' }, { label: 'Task list' }]} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Input icon="search" aria-label="Search tasks" placeholder="Search tasks" value={q} onChange={(e) => setQ(e.target.value)} className="min-w-0 flex-1 sm:max-w-xs" />
        <Select aria-label="Group by" value={group} onChange={(e) => { setGroup(e.target.value as GroupBy); setClosed([]); }} className="w-44">
          <option value="due">Group: due date</option>
          <option value="status">Group: status</option>
          <option value="project">Group: project</option>
          <option value="assignee">Group: assignee</option>
        </Select>
        <Button size="sm" variant={mine ? 'solid' : 'outline'} tone={mine ? 'primary' : 'secondary'} icon="user" aria-pressed={mine} onClick={() => setMine(!mine)}>My tasks</Button>
        <label className="flex items-center gap-2 text-sm text-fg"><input type="checkbox" className="accent-primary" checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} /> Hide done</label>
      </div>
      {groups.length === 0 ? (
        <EmptyState icon="check-square" title="No tasks match" />
      ) : (
        <div className="space-y-4">
          {groups.map((g) => {
            const isClosed = closed.includes(g.key);
            return (
              <section key={g.key} className="rounded-card border border-border bg-surface" aria-labelledby={`g-${g.key}`}>
                <h2 id={`g-${g.key}`}>
                  <button type="button" aria-expanded={!isClosed} onClick={() => toggle(g.key)} className="flex w-full items-center gap-2 px-4 py-3 text-start">
                    <Icon name="chevron-right" size={16} className={cn('text-fg-muted transition-transform', !isClosed && 'rotate-90')} />
                    <span className={cn('font-semibold', g.key === 'Overdue' ? 'text-danger' : 'text-fg')}>{g.key}</span>
                    <span className="rounded-full bg-surface-muted px-2 text-xs text-fg-muted">{g.items.length}</span>
                    <span className="ms-auto text-xs text-fg-muted">{g.items.reduce((a, t) => a + t.estimate, 0)} h</span>
                  </button>
                </h2>
                {!isClosed && (
                  <ul className="border-t border-border">
                    {g.items.map((t) => (
                      <li key={t.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-b border-border px-4 py-2.5 last:border-0 md:grid-cols-[auto_minmax(0,1fr)_12rem_6rem_7rem_6rem]">
                        <input type="checkbox" aria-label={`Mark ${t.title} done`} checked={t.status === 'done'} onChange={(e) => { biz.saveTask({ ...t, status: e.target.checked ? 'done' : 'todo' }); if (e.target.checked) toast.success('Task done', t.title); }} className="size-4 accent-primary" />
                        <Link to={`/projects/task-details?id=${t.id}`} className={cn('truncate text-sm', t.status === 'done' ? 'text-fg-muted line-through' : 'font-medium text-fg hover:text-link')}>{t.title}</Link>
                        <Avatar name={t.assignee} size="xs" className="md:hidden" />
                        <span className="col-start-2 truncate text-xs text-fg-muted md:col-start-auto">{pname(t.projectId)}</span>
                        <span className="hidden md:block"><Badge size="sm" tone={PRIORITY_TONE[t.priority]}>{t.priority}</Badge></span>
                        <span className="hidden md:block"><Badge size="sm" tone={STATUS_TONE[t.status]} variant="outline">{TASK_STATUS[t.status]}</Badge></span>
                        <span className={cn('hidden text-end text-xs md:block', t.dueIn < 0 && t.status !== 'done' ? 'text-danger' : 'text-fg-muted')}>{dueLabel(t.dueIn)}</span>
                      </li>
                    ))}
                    <li className="px-4 py-2">
                      {quick?.key === g.key ? (
                        <form
                          className="flex gap-2"
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (quick.title.trim()) add(g.key, quick.title.trim());
                            setQuick(null);
                          }}
                        >
                          <Input autoFocus size="sm" aria-label="Task title" value={quick.title} onChange={(e) => setQuick({ key: g.key, title: e.target.value })} onKeyDown={(e) => e.key === 'Escape' && setQuick(null)} className="flex-1" />
                          <Button size="sm" type="submit">Add</Button>
                          <Button size="sm" variant="ghost" tone="secondary" onClick={() => setQuick(null)}>Cancel</Button>
                        </form>
                      ) : (
                        <button type="button" onClick={() => setQuick({ key: g.key, title: '' })} className="flex items-center gap-2 text-sm text-fg-muted hover:text-link">
                          <Icon name="plus" size={14} /> Add task
                        </button>
                      )}
                    </li>
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
