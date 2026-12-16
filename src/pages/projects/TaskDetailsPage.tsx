import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { Badge, Progress } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { biz, day, dueLabel, EMPLOYEES, isoDate, TASK_STATUS, useProjects, useTasks, type Task, type TaskStatus } from '../business/data';
import { PRIORITY_TONE } from './shared';

interface Sub { id: string; text: string; done: boolean }
interface Comment { id: string; by: string; text: string; when: string }
interface Log { id: string; by: string; hours: number; note: string; when: string }
const STEPS = ['Collect requirements', 'First draft', 'Review with team', 'Final changes'];
const daysBetween = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.round((+new Date(y!, m! - 1, d!) - +day(0)) / 86_400_000);
};

export default function TaskDetailsPage() {
  const [params] = useSearchParams();
  const toast = useToast();
  const tasks = useTasks();
  const projects = useProjects();
  const t = tasks.find((x) => x.id === params.get('id')) ?? tasks.find((x) => x.status === 'doing') ?? tasks[0]!;
  const project = projects.find((p) => p.id === t.projectId);
  // Local sample detail per task, reset when you open another task.
  const [state, setState] = useState(() => init(t));
  if (state.id !== t.id) setState(init(t));
  const { subs, comments, logs, description } = state;
  const [newSub, setNewSub] = useState('');
  const [comment, setComment] = useState('');
  const [log, setLog] = useState({ hours: '', note: '' });
  const [logErr, setLogErr] = useState('');
  const [editing, setEditing] = useState(false);
  const logged = logs.reduce((a, l) => a + l.hours, 0);
  const save = (patch: Partial<Task>, msg?: string) => {
    biz.saveTask({ ...t, ...patch });
    if (msg) toast.success(msg);
  };
  const patch = (p: Partial<ReturnType<typeof init>>) => setState((s) => ({ ...s, ...p }));

  return (
    <>
      <PageHeader
        title={t.title}
        description={project ? `In ${project.name}` : undefined}
        breadcrumbs={[{ label: 'Projects', to: '/projects/list' }, ...(project ? [{ label: project.name, to: `/projects/details?id=${project.id}` }] : []), { label: 'Task' }]}
        actions={
          t.status === 'done' ? (
            <Button variant="outline" tone="secondary" icon="refresh" onClick={() => save({ status: 'todo' }, 'Task reopened')}>Reopen</Button>
          ) : (
            <Button icon="check" tone="success" onClick={() => save({ status: 'done' }, 'Task marked done')}>Mark done</Button>
          )
        }
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid min-w-0 content-start gap-6">
          <Card title="Description" actions={<Button size="sm" variant="ghost" icon="edit" onClick={() => setEditing(!editing)}>{editing ? 'Done' : 'Edit'}</Button>}>
            {editing ? <Textarea rows={4} aria-label="Description" value={description} onChange={(e) => patch({ description: e.target.value })} /> : <p className="whitespace-pre-line text-sm text-fg">{description || 'No description yet.'}</p>}
          </Card>
          <Card title="Checklist" subtitle={`${subs.filter((s) => s.done).length} of ${subs.length} done`}>
            <Progress value={subs.length ? (subs.filter((s) => s.done).length / subs.length) * 100 : 0} size="sm" className="mb-4" label="Checklist done" />
            <ul className="space-y-1">
              {subs.map((s) => (
                <li key={s.id} className="group flex items-center gap-3 rounded-control px-2 py-1.5 hover:bg-surface-muted">
                  <input type="checkbox" checked={s.done} aria-label={s.text} onChange={() => patch({ subs: subs.map((x) => (x.id === s.id ? { ...x, done: !x.done } : x)) })} className="size-4 accent-primary" />
                  <span className={cn('flex-1 text-sm', s.done ? 'text-fg-muted line-through' : 'text-fg')}>{s.text}</span>
                  <button type="button" aria-label={`Remove ${s.text}`} onClick={() => patch({ subs: subs.filter((x) => x.id !== s.id) })} className="text-fg-subtle opacity-0 group-hover:opacity-100 focus:opacity-100 hover:text-danger">
                    <Icon name="close" size={14} />
                  </button>
                </li>
              ))}
            </ul>
            <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (newSub.trim()) { patch({ subs: [...subs, { id: `s${Date.now()}`, text: newSub.trim(), done: false }] }); setNewSub(''); } }}>
              <Input size="sm" aria-label="New checklist item" placeholder="Add an item" value={newSub} onChange={(e) => setNewSub(e.target.value)} className="flex-1" />
              <Button size="sm" type="submit" variant="outline" tone="secondary" disabled={!newSub.trim()}>Add</Button>
            </form>
          </Card>
          <Card title={`Comments (${comments.length})`}>
            <ul className="space-y-4">
              {comments.map((c) => (
                <li key={c.id} className="flex gap-3">
                  <Avatar name={c.by} size="sm" />
                  <div className="min-w-0 flex-1 rounded-card bg-surface-muted px-3 py-2">
                    <p className="text-sm"><span className="font-medium text-fg">{c.by}</span> <span className="text-xs text-fg-muted">{c.when}</span></p>
                    <p className="mt-1 text-sm text-fg">{c.text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <form className="mt-4 flex gap-3" onSubmit={(e) => { e.preventDefault(); if (comment.trim()) { patch({ comments: [...comments, { id: `c${Date.now()}`, by: 'Gopi Ram', text: comment.trim(), when: 'just now' }] }); setComment(''); } }}>
              <Avatar name="Gopi Ram" size="sm" />
              <div className="flex-1">
                <Textarea rows={2} aria-label="Comment" placeholder="Write a comment. Use @ to mention someone." value={comment} onChange={(e) => setComment(e.target.value)} />
                <Button size="sm" type="submit" className="mt-2" disabled={!comment.trim()}>Comment</Button>
              </div>
            </form>
          </Card>
        </div>
        <div className="grid content-start gap-6">
          <Card title="Details">
            <div className="grid gap-4">
              <Field label="Status">
                <Select value={t.status} onChange={(e) => save({ status: e.target.value as TaskStatus }, `Status set to ${TASK_STATUS[e.target.value as TaskStatus]}`)}>
                  {Object.entries(TASK_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </Select>
              </Field>
              <Field label="Assignee">
                <Select value={t.assignee} onChange={(e) => save({ assignee: e.target.value }, `Assigned to ${e.target.value}`)}>
                  {EMPLOYEES.map((e) => <option key={e.id}>{e.name}</option>)}
                </Select>
              </Field>
              <Field label="Priority">
                <Select value={t.priority} onChange={(e) => save({ priority: e.target.value as Task['priority'] })}>
                  {Object.keys(PRIORITY_TONE).map((k) => <option key={k} value={k}>{k[0]!.toUpperCase() + k.slice(1)}</option>)}
                </Select>
              </Field>
              <Field label="Due date" hint={dueLabel(t.dueIn)}>
                <Input type="date" value={isoDate(day(t.dueIn))} onChange={(e) => e.target.value && save({ dueIn: daysBetween(e.target.value) })} />
              </Field>
              <div className="flex flex-wrap gap-1.5">
                <Badge tone={PRIORITY_TONE[t.priority]}>{t.priority}</Badge>
                {t.labels.map((l) => <Badge key={l} tone="secondary" variant="outline">{l}</Badge>)}
              </div>
            </div>
          </Card>
          <Card title="Time tracking">
            <p className="text-sm text-fg-muted"><span className="text-lg font-semibold text-fg">{logged} h</span> logged of {t.estimate} h estimate</p>
            <Progress value={Math.min(100, (logged / t.estimate) * 100)} tone={logged > t.estimate ? 'danger' : 'primary'} size="sm" className="mt-2" label="Time used" />
            <ul className="mt-4 space-y-2 text-sm">
              {logs.map((l) => (
                <li key={l.id} className="flex gap-2"><span className="w-10 font-medium tabular-nums text-fg">{l.hours} h</span><span className="min-w-0 flex-1 truncate text-fg-muted">{l.note} · {l.by.split(' ')[0]}</span><span className="text-xs text-fg-subtle">{l.when}</span></li>
              ))}
            </ul>
            <form
              className="mt-4 grid grid-cols-[5rem_minmax(0,1fr)] gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const h = Number(log.hours);
                if (!(h > 0 && h <= 12)) return setLogErr('Enter hours between 0.25 and 12.');
                setLogErr('');
                patch({ logs: [...logs, { id: `l${Date.now()}`, by: 'Gopi Ram', hours: h, note: log.note.trim() || 'Work', when: 'Today' }] });
                setLog({ hours: '', note: '' });
                toast.success(`${h} h logged`);
              }}
            >
              <Input size="sm" type="number" step="0.25" min="0" aria-label="Hours" placeholder="Hours" value={log.hours} invalid={!!logErr} onChange={(e) => setLog({ ...log, hours: e.target.value })} />
              <Input size="sm" aria-label="What did you do?" placeholder="What did you do?" value={log.note} onChange={(e) => setLog({ ...log, note: e.target.value })} />
              {logErr && <p className="col-span-2 text-xs text-danger">{logErr}</p>}
              <Button size="sm" type="submit" variant="outline" tone="secondary" icon="clock" className="col-span-2">Log time</Button>
            </form>
          </Card>
          {project && (
            <Link to={`/projects/kanban?project=${project.id}`} className="text-sm font-medium text-link hover:underline">See this task on the board</Link>
          )}
        </div>
      </div>
    </>
  );
}

function init(t: Task) {
  const n = Number(t.id.replace(/\D/g, '')) || 1;
  return {
    id: t.id,
    description: `${t.title} for the project. Share the result in the project folder and tag the reviewer when ready.\n\nAcceptance: reviewed by the project manager, no open comments.`,
    subs: STEPS.map((text, i): Sub => ({ id: `s${i}`, text, done: t.status === 'done' || i < (n % 3) })),
    comments: [
      { id: 'c1', by: 'Meera Iyer', text: 'I have added the reference files to the project folder.', when: '2 days ago' },
      { id: 'c2', by: t.assignee, text: 'Thanks, starting on this today.', when: 'Yesterday' },
    ] as Comment[],
    logs: [
      { id: 'l1', by: t.assignee, hours: Math.min(t.estimate, 1.5), note: 'Research', when: 'Mon' },
      ...(t.status !== 'todo' ? [{ id: 'l2', by: t.assignee, hours: Math.max(0.5, Math.round(t.estimate * 0.4)), note: 'First draft', when: 'Tue' }] : []),
    ] as Log[],
  };
}
