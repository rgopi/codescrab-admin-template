import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Avatar } from '@/components/data/Display';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { KanbanBoard, type KanbanCard, type KanbanColumn } from '@/plugins/kanban/KanbanBoard';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { cn } from '@/utilities/cn';
import { biz, day, dueLabel, EMPLOYEES, TASK_STATUS, useProjects, useTasks, type Task, type TaskStatus } from './data';

const COLUMNS: KanbanColumn[] = [
  { id: 'todo', title: 'To do', tone: 'secondary' },
  { id: 'doing', title: 'In progress', tone: 'info', limit: 12 },
  { id: 'review', title: 'In review', tone: 'warning' },
  { id: 'done', title: 'Done', tone: 'success' },
];
const PRIORITY_TONE = { low: 'secondary', medium: 'info', high: 'warning', urgent: 'danger' } as const;

export default function TasksPage() {
  const [params, setParams] = useSearchParams();
  const projects = useProjects();
  const tasks = useTasks();
  const toast = useToast();
  const dialogs = useDialogs();
  const [mode, setMode] = useState<'board' | 'list'>('board');
  const [mine, setMine] = useState(false);
  const [edit, setEdit] = useState<Task | null>(null);
  const [err, setErr] = useState('');
  const projectId = params.get('project') ?? 'all';
  const pname = (id: string) => projects.find((p) => p.id === id)?.name ?? '—';

  const visible = useMemo(() => tasks.filter((t) => (projectId === 'all' || t.projectId === projectId) && (!mine || t.assignee === 'Gopi Ram')), [tasks, projectId, mine]);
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
    biz.setTasks(tasks.map((t) => (status.has(t.id) ? { ...t, status: status.get(t.id)! } : t)));
    if (moved) toast.info(`Moved to ${TASK_STATUS[status.get(moved.id)!]}`, moved.title);
  };
  const open = (t?: Partial<Task>) => {
    setErr('');
    setEdit({ id: '', title: '', projectId: projectId !== 'all' ? projectId : projects[0]!.id, assignee: 'Gopi Ram', status: 'todo', priority: 'medium', dueIn: 7, estimate: 2, labels: ['Ops'], ...t });
  };
  const save = () => {
    if (!edit) return;
    if (!edit.title.trim()) return setErr('Enter a task title.');
    const t = { ...edit, title: edit.title.trim(), id: edit.id || biz.newId('tk') };
    biz.saveTask(t);
    setEdit(null);
    toast.success(edit.id ? 'Task updated' : 'Task added', t.title);
  };

  const columns: DataColumn<Task>[] = [
    { key: 'title', header: 'Task', sortable: true, cell: (t) => <span className={cn('font-medium', t.status === 'done' ? 'text-fg-muted line-through' : 'text-fg')}>{t.title}</span> },
    { key: 'project', header: 'Project', accessor: (t) => pname(t.projectId), filter: 'select', sortable: true },
    { key: 'assignee', header: 'Assignee', filter: 'select', cell: (t) => <span className="flex items-center gap-2 whitespace-nowrap"><Avatar name={t.assignee} size="xs" />{t.assignee}</span> },
    { key: 'priority', header: 'Priority', filter: 'select', cell: (t) => <Badge size="sm" tone={PRIORITY_TONE[t.priority]}>{t.priority}</Badge> },
    { key: 'due', header: 'Due', sortable: true, accessor: (t) => t.dueIn, cell: (t) => <span className={cn('whitespace-nowrap', t.dueIn < 0 && t.status !== 'done' && 'text-danger-soft-fg')}>{dueLabel(t.dueIn)}</span> },
    { key: 'estimate', header: 'Estimate', align: 'end', cell: (t) => `${t.estimate} h`, defaultHidden: true },
    { key: 'status', header: 'Status', filter: 'select', accessor: (t) => TASK_STATUS[t.status] },
  ];

  return (
    <>
      <PageHeader title="Tasks" description="Work across projects on a board or in a list." breadcrumbs={[{ label: 'Business' }, { label: 'Tasks' }]} actions={<Button icon="plus" onClick={() => open()}>New task</Button>} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SegmentedControl label="View" value={mode} onChange={setMode} options={[{ value: 'board', label: 'Board', icon: 'layout-columns' }, { value: 'list', label: 'List', icon: 'list' }]} />
        <Select aria-label="Project" value={projectId} onChange={(e) => setParams(e.target.value === 'all' ? {} : { project: e.target.value })} className="w-56">
          <option value="all">All projects</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
        <Button variant={mine ? 'solid' : 'outline'} tone={mine ? 'primary' : 'secondary'} size="sm" icon="user" aria-pressed={mine} onClick={() => setMine(!mine)}>
          My tasks
        </Button>
        <span className="ms-auto text-sm text-fg-muted">
          {visible.filter((t) => t.status !== 'done').length} open · {visible.filter((t) => t.dueIn < 0 && t.status !== 'done').length} overdue
        </span>
      </div>
      {mode === 'board' ? (
        <KanbanBoard
          columns={COLUMNS}
          cards={cards}
          onChange={onBoardChange}
          onCardClick={(c) => open(tasks.find((t) => t.id === c.id))}
          onAddCard={(col, title) => {
            const t: Task = { id: biz.newId('tk'), title, projectId: projectId !== 'all' ? projectId : projects[0]!.id, assignee: 'Gopi Ram', status: col as TaskStatus, priority: 'medium', dueIn: 7, estimate: 2, labels: ['Ops'] };
            biz.saveTask(t);
            toast.success('Task added', title);
          }}
        />
      ) : (
        <DataTable
          data={visible}
          columns={columns}
          rowKey={(t) => t.id}
          searchable
          selectable
          defaultPageSize={15}
          exportFileName="tasks"
          onRowClick={(t) => open(t)}
          bulkActions={(sel, clear) => (
            <>
              <Button size="sm" variant="outline" tone="secondary" icon="check" onClick={() => { biz.setTasks(tasks.map((t) => (sel.some((s) => s.id === t.id) ? { ...t, status: 'done' } : t))); clear(); toast.success(`${sel.length} tasks done`); }}>
                Mark done
              </Button>
              <Button size="sm" variant="outline" tone="danger" icon="trash" onClick={async () => { if (await dialogs.confirm({ title: `Delete ${sel.length} tasks?`, confirmLabel: 'Delete' })) { biz.removeTasks(sel.map((t) => t.id)); clear(); } }}>
                Delete
              </Button>
            </>
          )}
        />
      )}
      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        title={edit?.id ? 'Edit task' : 'New task'}
        footer={
          <>
            {edit?.id && (
              <Button variant="ghost" tone="danger" icon="trash" className="me-auto" onClick={() => { biz.removeTasks([edit.id]); setEdit(null); toast.success('Task deleted'); }}>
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
            <Field label="Title" required error={err || undefined} className="sm:col-span-2">
              <Input autoFocus value={edit.title} invalid={!!err} onChange={(e) => setEdit({ ...edit, title: e.target.value })} />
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
                {['low', 'medium', 'high', 'urgent'].map((p) => <option key={p}>{p}</option>)}
              </Select>
            </Field>
            <Field label="Due in (days)" hint={dueLabel(edit.dueIn)}>
              <Input type="number" value={edit.dueIn} onChange={(e) => setEdit({ ...edit, dueIn: Number(e.target.value) })} />
            </Field>
            <Field label="Estimate (hours)">
              <Input type="number" min={0} value={edit.estimate} onChange={(e) => setEdit({ ...edit, estimate: Math.max(0, Number(e.target.value)) })} />
            </Field>
          </div>
        )}
      </Modal>
    </>
  );
}
