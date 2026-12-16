import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card, StatCard } from '@/components/cards/Card';
import { AvatarGroup } from '@/components/data/Display';
import { Badge, EmptyState, Progress } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Dropdown } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { cn } from '@/utilities/cn';
import { inr, inrShort, num } from '../dashboards/kit';
import { statGrid } from '../ecommerce/shared';
import { biz, CLIENTS, day, dueLabel, EMPLOYEES, fmt, isoDate, PROJECT_TONE, useProjects, useTasks, type Project, type ProjectStatus } from './data';

const STATUSES: ProjectStatus[] = ['Planning', 'In progress', 'At risk', 'On hold', 'Completed'];

export default function ProjectsPage() {
  const projects = useProjects();
  const tasks = useTasks();
  const toast = useToast();
  const dialogs = useDialogs();
  const navigate = useNavigate();
  const [view, setView] = useState<'all' | ProjectStatus>('all');
  const [q, setQ] = useState('');
  const [edit, setEdit] = useState<(Project & { dueDate: string }) | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const list = useMemo(() => projects.filter((p) => (view === 'all' || p.status === view) && (!q || `${p.name} ${p.client} ${p.manager}`.toLowerCase().includes(q.toLowerCase()))), [projects, view, q]);
  const active = projects.filter((p) => p.status !== 'Completed');

  const open = (p?: Project) => {
    setErrors({});
    setEdit(
      p
        ? { ...p, dueDate: isoDate(day(p.dueIn)) }
        : { id: '', name: '', client: 'Internal', manager: 'Gopi Ram', team: [], start: fmt(day(0)), due: '', dueIn: 30, budget: 0, spent: 0, progress: 0, status: 'Planning', priority: 'Medium', description: '', dueDate: isoDate(day(30)) },
    );
  };
  const save = () => {
    if (!edit) return;
    const e: Record<string, string> = {};
    if (!edit.name.trim()) e.name = 'Enter a project name.';
    if (!edit.dueDate) e.due = 'Pick a due date.';
    if (!(edit.budget > 0)) e.budget = 'Enter a budget above zero.';
    setErrors(e);
    if (Object.keys(e).length) return;
    const due = new Date(edit.dueDate);
    const dueIn = Math.round((due.getTime() - day(0).getTime()) / 864e5);
    const { dueDate: _omit, ...rest } = edit;
    void _omit;
    const p: Project = { ...rest, id: edit.id || biz.newId('pr'), due: fmt(due), dueIn, progress: edit.status === 'Completed' ? 100 : edit.progress };
    biz.saveProject(p);
    setEdit(null);
    toast.success(edit.id ? 'Project updated' : 'Project created', p.name);
  };

  return (
    <>
      <PageHeader title="Projects" description="Client and internal projects with budget, progress and deadlines." breadcrumbs={[{ label: 'Business' }, { label: 'Projects' }]} actions={<Button icon="plus" onClick={() => open()}>New project</Button>} />
      <div className={statGrid}>
        <StatCard label="Active projects" value={num(active.length)} icon="briefcase" />
        <StatCard label="At risk" value={num(projects.filter((p) => p.status === 'At risk').length)} icon="alert-triangle" tone="danger" />
        <StatCard label="Budget in play" value={inrShort(active.reduce((a, p) => a + p.budget, 0))} icon="wallet" tone="info" />
        <StatCard label="Open tasks" value={num(tasks.filter((t) => t.status !== 'done').length)} icon="check-square" tone="warning" />
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="overflow-x-auto">
          <SegmentedControl label="Status" value={view} onChange={setView} options={[{ value: 'all', label: 'All' }, ...STATUSES.map((s) => ({ value: s, label: s }))]} />
        </span>
        <Input icon="search" aria-label="Search projects" placeholder="Search projects" value={q} onChange={(e) => setQ(e.target.value)} className="min-w-0 flex-1 sm:max-w-xs" />
      </div>
      {list.length === 0 ? (
        <EmptyState icon="briefcase" title="No projects match" description="Try another status or search." />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => {
            const pt = tasks.filter((t) => t.projectId === p.id);
            const over = p.spent > p.budget;
            return (
              <Card key={p.id} hoverable>
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-semibold text-fg">{p.name}</h2>
                    <p className="truncate text-sm text-fg-muted">{p.client}</p>
                  </div>
                  <Badge tone={PROJECT_TONE[p.status]}>{p.status}</Badge>
                  <Dropdown
                    placement="bottom-end"
                    items={[
                      { id: 'e', label: 'Edit', icon: 'edit', onSelect: () => open(p) },
                      { id: 't', label: 'View tasks', icon: 'check-square', onSelect: () => navigate(`/business/tasks?project=${p.id}`) },
                      { id: 'd', label: 'Delete', icon: 'trash', danger: true, onSelect: async () => { if (await dialogs.confirm({ title: `Delete ${p.name}?`, message: `Its ${pt.length} tasks will be deleted too.`, confirmLabel: 'Delete' })) { biz.removeProject(p.id); toast.success('Project deleted'); } } },
                    ]}
                    trigger={(t) => (
                      <button type="button" {...t} aria-label={`Actions for ${p.name}`} className="-me-2 -mt-1 grid size-8 shrink-0 place-items-center rounded-control text-fg-muted hover:bg-surface-muted hover:text-fg">
                        <Icon name="dots-vertical" size={16} />
                      </button>
                    )}
                  />
                </div>
                <Progress value={p.progress} className="mt-4" label="Progress" showValue tone={p.status === 'At risk' ? 'danger' : p.status === 'Completed' ? 'success' : 'primary'} />
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-fg-muted">Due</dt>
                    <dd className={cn('font-medium', p.dueIn < 0 && p.status !== 'Completed' ? 'text-danger-soft-fg' : 'text-fg')}>{p.status === 'Completed' ? p.due : dueLabel(p.dueIn)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-fg-muted">Spent</dt>
                    <dd className={cn('font-medium tabular-nums', over ? 'text-danger-soft-fg' : 'text-fg')}>
                      {inrShort(p.spent)} <span className="font-normal text-fg-muted">of {inrShort(p.budget)}</span>
                    </dd>
                  </div>
                </dl>
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-4">
                  <AvatarGroup people={p.team.map((id) => ({ name: EMPLOYEES.find((e) => e.id === id)!.name }))} max={4} size="xs" />
                  <Link to={`/business/tasks?project=${p.id}`} className="text-sm text-link hover:underline">
                    {pt.filter((t) => t.status === 'done').length}/{pt.length} tasks
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        size="lg"
        title={edit?.id ? `Edit ${edit.name}` : 'New project'}
        footer={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => setEdit(null)}>Cancel</Button>
            <Button onClick={save}>Save project</Button>
          </>
        }
      >
        {edit && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Project name" required error={errors.name} className="sm:col-span-2">
              <Input autoFocus value={edit.name} invalid={!!errors.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
            </Field>
            <Field label="Client">
              <Select value={edit.client} onChange={(e) => setEdit({ ...edit, client: e.target.value })}>
                <option>Internal</option>
                {CLIENTS.map((c) => <option key={c}>{c}</option>)}
              </Select>
            </Field>
            <Field label="Project manager">
              <Select value={edit.manager} onChange={(e) => setEdit({ ...edit, manager: e.target.value })}>
                {EMPLOYEES.map((e) => <option key={e.id}>{e.name}</option>)}
              </Select>
            </Field>
            <Field label="Due date" required error={errors.due}>
              <Input type="date" value={edit.dueDate} invalid={!!errors.due} onChange={(e) => setEdit({ ...edit, dueDate: e.target.value })} />
            </Field>
            <Field label="Budget (₹)" required error={errors.budget} hint={edit.budget > 0 ? inr(edit.budget) : undefined}>
              <Input type="number" min={0} value={edit.budget || ''} invalid={!!errors.budget} onChange={(e) => setEdit({ ...edit, budget: Number(e.target.value) })} />
            </Field>
            <Field label="Status">
              <Select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value as ProjectStatus })}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </Select>
            </Field>
            <Field label="Priority">
              <Select value={edit.priority} onChange={(e) => setEdit({ ...edit, priority: e.target.value as Project['priority'] })}>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </Select>
            </Field>
            <Field label={`Progress (${edit.progress}%)`} className="sm:col-span-2">
              <input type="range" min={0} max={100} step={5} value={edit.progress} onChange={(e) => setEdit({ ...edit, progress: Number(e.target.value) })} className="w-full accent-primary" aria-label="Progress" />
            </Field>
            <Field label="Description" className="sm:col-span-2">
              <Textarea rows={3} value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
            </Field>
          </div>
        )}
      </Modal>
    </>
  );
}
