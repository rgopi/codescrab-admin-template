import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AvatarGroup } from '@/components/data/Display';
import { useToast } from '@/components/feedback/Toast';
import { Select } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { KanbanBoard, type KanbanCard, type KanbanColumn } from '@/plugins/kanban/KanbanBoard';
import { biz, day, TASK_STATUS, useProjects, useTasks, type Task, type TaskStatus } from '../business/data';
import { ProjectProgress, teamOf } from './shared';

const COLUMNS: KanbanColumn[] = [
  { id: 'todo', title: 'To do', tone: 'secondary' },
  { id: 'doing', title: 'In progress', tone: 'info', limit: 6 },
  { id: 'review', title: 'In review', tone: 'warning', limit: 4 },
  { id: 'done', title: 'Done', tone: 'success' },
];
const LABEL_TONE = { Design: 'primary', Dev: 'info', Ops: 'secondary', Finance: 'success', Content: 'warning' } as const;
// Stable sample counts so cards show comments, files and checklists.
const extras = (t: Task, i: number): Pick<KanbanCard, 'comments' | 'attachments' | 'checklist'> => ({
  comments: i % 3 === 0 ? (i % 5) + 1 : undefined,
  attachments: i % 4 === 1 ? 2 : undefined,
  checklist: i % 2 === 0 ? [t.status === 'done' ? 4 : i % 4, 4] : undefined,
});

export default function ProjectKanbanPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const projects = useProjects();
  const tasks = useTasks();
  const p = projects.find((x) => x.id === params.get('project')) ?? projects.find((x) => x.status === 'In progress') ?? projects[0]!;
  const [who, setWho] = useState('all');
  const [label, setLabel] = useState('all');
  const mine = tasks.filter((t) => t.projectId === p.id);
  const people = [...new Set(mine.map((t) => t.assignee))].sort();
  const visible = mine.filter((t) => (who === 'all' || t.assignee === who) && (label === 'all' || t.labels.includes(label)));

  const cards = useMemo(() => {
    const out: Record<string, KanbanCard[]> = { todo: [], doing: [], review: [], done: [] };
    visible.forEach((t, i) =>
      out[t.status]!.push({
        id: t.id,
        title: t.title,
        labels: t.labels.map((l) => ({ text: l, tone: LABEL_TONE[l as keyof typeof LABEL_TONE] ?? 'secondary' })),
        assignees: [t.assignee],
        due: t.status === 'done' ? undefined : day(t.dueIn),
        priority: t.priority,
        ...extras(t, i),
      }),
    );
    return out;
  }, [visible]);

  return (
    <>
      <PageHeader
        title="Kanban board"
        description="Drag cards between columns. In progress and In review have work-in-progress limits."
        breadcrumbs={[{ label: 'Projects', to: '/projects/list' }, { label: 'Kanban board' }]}
        actions={<AvatarGroup people={teamOf(p).map((name) => ({ name }))} max={5} size="sm" />}
      />
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <Select aria-label="Project" value={p.id} onChange={(e) => setParams({ project: e.target.value })} className="w-64">
          {projects.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </Select>
        <Select aria-label="Assignee" value={who} onChange={(e) => setWho(e.target.value)} className="w-48">
          <option value="all">Everyone</option>
          {people.map((n) => <option key={n}>{n}</option>)}
        </Select>
        <Select aria-label="Label" value={label} onChange={(e) => setLabel(e.target.value)} className="w-40">
          <option value="all">All labels</option>
          {Object.keys(LABEL_TONE).map((l) => <option key={l}>{l}</option>)}
        </Select>
        <ProjectProgress p={p} className="ms-auto w-full sm:w-64" />
      </div>
      <KanbanBoard
        columns={COLUMNS}
        cards={cards}
        onChange={(next) => {
          const status = new Map<string, TaskStatus>();
          Object.entries(next).forEach(([col, list]) => list.forEach((c) => status.set(c.id, col as TaskStatus)));
          const moved = tasks.find((t) => status.has(t.id) && status.get(t.id) !== t.status);
          biz.setTasks(tasks.map((t) => (status.has(t.id) ? { ...t, status: status.get(t.id)! } : t)));
          if (moved) toast.info(`Moved to ${TASK_STATUS[status.get(moved.id)!]}`, moved.title);
        }}
        onCardClick={(c) => navigate(`/projects/task-details?id=${c.id}`)}
        onAddCard={(col, title) => {
          biz.saveTask({ id: biz.newId('tk'), title, projectId: p.id, assignee: who === 'all' ? 'Gopi Ram' : who, status: col as TaskStatus, priority: 'medium', dueIn: 7, estimate: 2, labels: [label === 'all' ? 'Ops' : label] });
          toast.success('Card added', title);
        }}
      />
    </>
  );
}
