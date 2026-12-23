import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card, StatCard } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { Badge, EmptyState, Skeleton } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { useDemoLoading } from '@/hooks/useDemoLoading';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { TagInput } from '@/plugins/inputs/Combobox';
import { KanbanBoard, type KanbanCard, type KanbanColumn } from '@/plugins/kanban/KanbanBoard';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { cn } from '@/utilities/cn';
import { biz, day, dayOffset, dueLabel, EMPLOYEES, fmt, isoDate, TASK_STATUS, useProjects, useTasks, type Task, type TaskStatus } from './data';
import { DUE_FILTERS, filterTasks, isOverdue, NO_FILTERS, sortTasks, taskCounts, type DueFilter, type TaskFilters, type TaskSort } from './taskFilters';

const COLUMNS: KanbanColumn[] = [
  { id: 'todo', title: 'To do', tone: 'secondary' },
  { id: 'doing', title: 'In progress', tone: 'info', limit: 12 },
  { id: 'review', title: 'In review', tone: 'warning' },
  { id: 'done', title: 'Done', tone: 'success' },
];
const PRIORITY_TONE = { low: 'secondary', medium: 'info', high: 'warning', urgent: 'danger' } as const;
const STATUS_TONE = { todo: 'secondary', doing: 'info', review: 'warning', done: 'success' } as const;
const PRIORITIES = ['urgent', 'high', 'medium', 'low'] as const;
const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);
const ME = 'Gopi Ram';

export default function TasksPage() {
  const [params, setParams] = useSearchParams();
  const projects = useProjects();
  const tasks = useTasks();
  const toast = useToast();
  const dialogs = useDialogs();
  const [loading, reload] = useDemoLoading();
  const [mode, setMode] = useState<'board' | 'list'>('board');
  const [filters, setFilters] = useState<TaskFilters>(NO_FILTERS);
  const [sort, setSort] = useState<TaskSort>('due');
  const [viewId, setViewId] = useState<string | null>(null);
  const [edit, setEdit] = useState<Task | null>(null);
  const [err, setErr] = useState<{ title?: string; due?: string }>({});
  const projectId = params.get('project') ?? 'all';
  const pname = (id: string) => projects.find((p) => p.id === id)?.name ?? '—';
  const view = tasks.find((t) => t.id === viewId);

  const inProject = useMemo(() => tasks.filter((t) => projectId === 'all' || t.projectId === projectId), [tasks, projectId]);
  const visible = useMemo(() => sortTasks(filterTasks(inProject, filters), sort), [inProject, filters, sort]);
  const counts = taskCounts(inProject);
  const filtering = JSON.stringify(filters) !== JSON.stringify(NO_FILTERS);
  const setF = (p: Partial<TaskFilters>) => setFilters((f) => ({ ...f, ...p }));
  const clear = () => {
    setFilters(NO_FILTERS);
    setParams({});
  };

  const cards = useMemo(() => {
    const out: Record<string, KanbanCard[]> = { todo: [], doing: [], review: [], done: [] };
    visible.forEach((t) =>
      out[t.status]!.push({
        id: t.id,
        title: t.title,
        description: projectId === 'all' ? pname(t.projectId) : undefined,
        labels: t.labels.map((l) => ({ text: l, tone: 'primary' as const })),
        assignees: [t.assignee],
        due: day(t.dueIn),
        priority: t.priority,
      }),
    );
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, projectId, projects]);

  const onBoardChange = (next: Record<string, KanbanCard[]>) => {
    const status = new Map<string, TaskStatus>();
    Object.entries(next).forEach(([col, list]) => list.forEach((c) => status.set(c.id, col as TaskStatus)));
    const moved = tasks.find((t) => status.has(t.id) && status.get(t.id) !== t.status);
    if (!moved) return;
    const to = status.get(moved.id)!;
    biz.saveTask({ ...moved, status: to });
    toast.info(`Moved to ${TASK_STATUS[to]}`, moved.title);
  };
  const blank = (t?: Partial<Task>): Task => ({ id: '', title: '', description: '', projectId: projectId !== 'all' ? projectId : projects[0]!.id, assignee: ME, status: 'todo', priority: 'medium', dueIn: 7, estimate: 2, labels: ['Ops'], ...t });
  const open = (t?: Partial<Task>) => {
    setErr({});
    setViewId(null);
    setEdit(blank(t));
  };
  const save = () => {
    if (!edit) return;
    const e = { title: edit.title.trim() ? undefined : 'Enter a task title.', due: Number.isFinite(edit.dueIn) ? undefined : 'Choose a due date.' };
    setErr(e);
    if (e.title || e.due) return;
    const t = { ...edit, title: edit.title.trim(), description: edit.description?.trim(), id: edit.id || biz.newId('tk') };
    biz.saveTask(t);
    setEdit(null);
    toast.success(edit.id ? 'Task updated' : 'Task added', t.title);
  };
  const remove = async (list: Task[], after?: () => void) => {
    const one = list.length === 1;
    if (!(await dialogs.confirm({ title: one ? `Delete "${list[0]!.title}"?` : `Delete ${list.length} tasks?`, message: 'This cannot be undone.', confirmLabel: 'Delete' }))) return;
    biz.removeTasks(list.map((t) => t.id));
    setViewId(null);
    setEdit(null);
    after?.();
    toast.success(one ? 'Task deleted' : `${list.length} tasks deleted`);
  };
  const toggleDone = (t: Task) => {
    const status = t.status === 'done' ? 'todo' : 'done';
    biz.saveTask({ ...t, status });
    toast.success(status === 'done' ? 'Task completed' : 'Task reopened', t.title);
  };

  const columns: DataColumn<Task>[] = [
    {
      key: 'title',
      header: 'Task',
      cell: (t) => (
        <span className="flex items-center gap-2.5">
          <input type="checkbox" aria-label={`Mark ${t.title} complete`} checked={t.status === 'done'} onClick={(e) => e.stopPropagation()} onChange={() => toggleDone(t)} className="size-4 shrink-0 accent-primary" />
          <span className={cn('font-medium', t.status === 'done' ? 'text-fg-muted line-through' : 'text-fg')}>{t.title}</span>
        </span>
      ),
    },
    { key: 'project', header: 'Project', accessor: (t) => pname(t.projectId) },
    { key: 'assignee', header: 'Assignee', cell: (t) => <span className="flex items-center gap-2 whitespace-nowrap"><Avatar name={t.assignee} size="xs" />{t.assignee}</span> },
    { key: 'priority', header: 'Priority', cell: (t) => <Badge size="sm" tone={PRIORITY_TONE[t.priority]}>{cap(t.priority)}</Badge> },
    { key: 'due', header: 'Due', accessor: (t) => fmt(day(t.dueIn)), cell: (t) => <span className={cn('whitespace-nowrap', isOverdue(t) && 'text-danger-soft-fg')}>{dueLabel(t.dueIn)}</span> },
    { key: 'labels', header: 'Tags', accessor: (t) => t.labels.join(', '), defaultHidden: true },
    { key: 'estimate', header: 'Estimate', align: 'end', cell: (t) => `${t.estimate} h`, defaultHidden: true },
    { key: 'status', header: 'Status', accessor: (t) => TASK_STATUS[t.status], cell: (t) => <Badge size="sm" variant="outline" tone={STATUS_TONE[t.status]}>{TASK_STATUS[t.status]}</Badge> },
  ];

  const stats = [
    ['Total', counts.total, 'layers', 'primary', { status: 'all', due: 'all' }],
    ['Pending', counts.pending, 'clock', 'secondary', { status: 'todo', due: 'all' }],
    ['In progress', counts.progress, 'activity', 'info', { status: 'active', due: 'all' }],
    ['Completed', counts.completed, 'check-circle', 'success', { status: 'done', due: 'all' }],
    ['Overdue', counts.overdue, 'alert-triangle', 'danger', { status: 'all', due: 'overdue' }],
  ] as const;

  return (
    <>
      <PageHeader
        title="Task manager"
        description="Plan project work with owners, priorities and due dates, on a board or in a list."
        breadcrumbs={[{ label: 'Applications' }, { label: 'Task manager' }]}
        actions={
          <>
            <Button variant="outline" tone="secondary" icon="refresh" loading={loading} onClick={reload}>Reload</Button>
            <Button icon="plus" onClick={() => open()}>New task</Button>
          </>
        }
      />
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
        {stats.map(([label, value, icon, tone, f]) => (
          <button key={label} type="button" aria-label={`${label}: ${value}. Show these tasks`} aria-pressed={filters.status === f.status && filters.due === f.due} onClick={() => setF(f)} className="rounded-card text-start outline-offset-2 aria-pressed:ring-2 aria-pressed:ring-primary">
            <StatCard label={label} value={loading ? '…' : value} icon={icon} tone={tone} className="h-full transition hover:border-primary" />
          </button>
        ))}
      </div>

      <Card className="mb-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input icon="search" type="search" aria-label="Search tasks by title or description" placeholder="Search title or description" value={filters.search} onChange={(e) => setF({ search: e.target.value })} className="sm:col-span-2" />
          <Select aria-label="Project" value={projectId} onChange={(e) => setParams(e.target.value === 'all' ? {} : { project: e.target.value })}>
            <option value="all">All projects</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </Select>
          <Select aria-label="Status" value={filters.status} onChange={(e) => setF({ status: e.target.value as TaskFilters['status'] })}>
            <option value="all">Any status</option>
            <option value="active">In progress or review</option>
            {Object.entries(TASK_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
          <Select aria-label="Priority" value={filters.priority} onChange={(e) => setF({ priority: e.target.value as TaskFilters['priority'] })}>
            <option value="all">Any priority</option>
            {PRIORITIES.map((p) => <option key={p} value={p}>{cap(p)}</option>)}
          </Select>
          <Select aria-label="Assignee" value={filters.assignee} onChange={(e) => setF({ assignee: e.target.value })}>
            <option value="all">Anyone</option>
            <option value={ME}>{ME} (me)</option>
            {EMPLOYEES.filter((e) => e.name !== ME).map((e) => <option key={e.id}>{e.name}</option>)}
          </Select>
          <Select aria-label="Due date" value={filters.due} onChange={(e) => setF({ due: e.target.value as DueFilter })}>
            {Object.entries(DUE_FILTERS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
          <Select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value as TaskSort)}>
            <option value="due">Sort: due date</option>
            <option value="priority">Sort: priority</option>
            <option value="status">Sort: status</option>
            <option value="updated">Sort: recently updated</option>
          </Select>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <SegmentedControl label="View" value={mode} onChange={setMode} options={[{ value: 'board', label: 'Board', icon: 'layout-columns' }, { value: 'list', label: 'List', icon: 'list' }]} />
          <p className="text-sm text-fg-muted" role="status">
            {visible.length} of {inProject.length} tasks
          </p>
          {(filtering || projectId !== 'all') && <Button size="sm" variant="ghost" tone="secondary" icon="close" onClick={clear}>Clear filters</Button>}
        </div>
      </Card>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4" aria-busy="true" aria-label="Loading tasks">
          {[0, 1, 2, 3].map((c) => (
            <div key={c} className="space-y-3 rounded-card border border-border bg-surface p-4">
              <Skeleton className="h-5 w-24" />
              {[0, 1, 2].map((i) => <Skeleton key={i} className="h-24 w-full" />)}
            </div>
          ))}
        </div>
      ) : !inProject.length ? (
        <Card>
          <EmptyState icon="check-square" title="No tasks yet" description="Add the first task to start planning." actions={<Button icon="plus" onClick={() => open()}>New task</Button>} />
        </Card>
      ) : !visible.length ? (
        <Card>
          <EmptyState icon="search" title="No matching tasks" description="No task fits the search and filters." actions={<Button variant="outline" tone="secondary" onClick={clear}>Clear filters</Button>} />
        </Card>
      ) : mode === 'board' ? (
        <KanbanBoard
          columns={COLUMNS}
          cards={cards}
          onChange={onBoardChange}
          onCardClick={(c) => setViewId(c.id)}
          onAddCard={(col, title) => {
            biz.saveTask(blank({ id: biz.newId('tk'), title, status: col as TaskStatus }));
            toast.success('Task added', title);
          }}
        />
      ) : (
        <DataTable
          data={visible}
          columns={columns}
          rowKey={(t) => t.id}
          searchable={false}
          selectable
          defaultPageSize={15}
          exportFileName="tasks"
          onRowClick={(t) => setViewId(t.id)}
          bulkActions={(sel, clearSel) => (
            <>
              <Button size="sm" variant="outline" tone="secondary" icon="check" onClick={() => { biz.setTasks(tasks.map((t) => (sel.some((s) => s.id === t.id) ? { ...t, status: 'done', updatedAt: Date.now() } : t))); clearSel(); toast.success(`${sel.length} tasks completed`); }}>
                Mark complete
              </Button>
              <Button size="sm" variant="outline" tone="danger" icon="trash" onClick={() => void remove(sel, clearSel)}>
                Delete
              </Button>
            </>
          )}
        />
      )}
      <p className="mt-4 text-sm text-fg-muted">
        Changes stay until you reload the browser. For short personal checklists, use the <Link to="/apps/todo" className="text-link hover:underline">to-do list</Link>.
      </p>

      <Modal
        open={!!view}
        onClose={() => setViewId(null)}
        title={view?.title}
        description={view && pname(view.projectId)}
        footer={
          view && (
            <>
              <Button variant="ghost" tone="danger" icon="trash" className="me-auto" onClick={() => void remove([view])}>Delete</Button>
              <Button variant="outline" tone="secondary" icon="edit" onClick={() => open(view)}>Edit</Button>
              <Button tone={view.status === 'done' ? 'secondary' : 'success'} icon={view.status === 'done' ? 'undo' : 'check'} onClick={() => toggleDone(view)}>
                {view.status === 'done' ? 'Reopen' : 'Mark complete'}
              </Button>
            </>
          )
        }
      >
        {view && (
          <>
            <p className="text-sm whitespace-pre-line text-fg">{view.description || 'No description.'}</p>
            <dl className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-6 gap-y-3 text-sm">
              <dt className="text-fg-muted">Status</dt>
              <dd><Badge tone={STATUS_TONE[view.status]}>{TASK_STATUS[view.status]}</Badge></dd>
              <dt className="text-fg-muted">Priority</dt>
              <dd><Badge tone={PRIORITY_TONE[view.priority]}>{cap(view.priority)}</Badge></dd>
              <dt className="text-fg-muted">Due</dt>
              <dd className={isOverdue(view) ? 'text-danger-soft-fg' : 'text-fg'}>{fmt(day(view.dueIn))} ({dueLabel(view.dueIn).toLowerCase()})</dd>
              <dt className="text-fg-muted">Assignee</dt>
              <dd className="flex items-center gap-2 text-fg"><Avatar name={view.assignee} size="xs" />{view.assignee}</dd>
              <dt className="text-fg-muted">Estimate</dt>
              <dd className="text-fg">{view.estimate} hours</dd>
              <dt className="text-fg-muted">Tags</dt>
              <dd className="flex flex-wrap gap-1.5">{view.labels.length ? view.labels.map((l) => <Badge key={l} tone="secondary">{l}</Badge>) : '—'}</dd>
              <dt className="text-fg-muted">Updated</dt>
              <dd className="text-fg">{view.updatedAt ? new Date(view.updatedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—'}</dd>
            </dl>
          </>
        )}
      </Modal>

      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        title={edit?.id ? 'Edit task' : 'New task'}
        footer={
          <>
            {edit?.id && (
              <Button variant="ghost" tone="danger" icon="trash" className="me-auto" onClick={() => void remove([edit])}>
                Delete
              </Button>
            )}
            <Button variant="ghost" tone="secondary" onClick={() => setEdit(null)}>Cancel</Button>
            <Button onClick={save}>Save</Button>
          </>
        }
      >
        {edit && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title" required error={err.title} className="sm:col-span-2">
              <Input data-autofocus="" value={edit.title} invalid={!!err.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} />
            </Field>
            <Field label="Description" className="sm:col-span-2">
              <Textarea rows={3} value={edit.description ?? ''} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
            </Field>
            <Field label="Project">
              <Select value={edit.projectId} onChange={(e) => setEdit({ ...edit, projectId: e.target.value })}>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </Select>
            </Field>
            <Field label="Assignee">
              <Select value={edit.assignee} onChange={(e) => setEdit({ ...edit, assignee: e.target.value })}>
                {EMPLOYEES.map((e) => <option key={e.id}>{e.name}</option>)}
              </Select>
            </Field>
            <Field label="Status">
              <Select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value as TaskStatus })}>
                {Object.entries(TASK_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </Select>
            </Field>
            <Field label="Priority">
              <Select value={edit.priority} onChange={(e) => setEdit({ ...edit, priority: e.target.value as Task['priority'] })}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{cap(p)}</option>)}
              </Select>
            </Field>
            <Field label="Due date" required error={err.due} hint={Number.isFinite(edit.dueIn) ? dueLabel(edit.dueIn) : undefined}>
              <Input type="date" value={Number.isFinite(edit.dueIn) ? isoDate(day(edit.dueIn)) : ''} onChange={(e) => setEdit({ ...edit, dueIn: e.target.value ? dayOffset(e.target.value) : NaN })} />
            </Field>
            <Field label="Estimate (hours)">
              <Input type="number" min={0} value={edit.estimate} onChange={(e) => setEdit({ ...edit, estimate: Math.max(0, Number(e.target.value)) })} />
            </Field>
            <Field label="Tags" optional hint="Press Enter or comma after each tag." className="sm:col-span-2">
              <TagInput value={edit.labels} onChange={(labels) => setEdit({ ...edit, labels })} suggestions={['Design', 'Dev', 'Ops', 'Finance', 'Content']} max={5} />
            </Field>
          </div>
        )}
      </Modal>
    </>
  );
}
