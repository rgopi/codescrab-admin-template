/**
 * Helpers shared by the project management pages. Projects and tasks come
 * from the business store, so changes show up on the Business pages too.
 */
import { Link } from 'react-router-dom';
import { Progress } from '@/components/feedback/Feedback';
import { cn } from '@/utilities/cn';
import { day, EMPLOYEES, type Project, type Task } from '../business/data';

export const PRIORITY_TONE = { low: 'secondary', medium: 'info', high: 'warning', urgent: 'danger' } as const;
export const STATUS_TONE = { todo: 'secondary', doing: 'info', review: 'warning', done: 'success' } as const;
export const startIn = (p: Project) => p.startIn ?? 0;
export const memberName = (id: string) => EMPLOYEES.find((e) => e.id === id)?.name ?? id;
export const teamOf = (p: Project) => [p.manager, ...p.team.map(memberName).filter((n) => n !== p.manager)];

export interface Milestone {
  id: string;
  projectId: string;
  title: string;
  at: number;
  done: boolean;
}
const STEPS = ['Kick-off', 'Scope signed off', 'Design ready', 'First delivery', 'Final review', 'Handover'];
/** Six evenly spaced milestones between a project's start and due dates. */
export function milestones(p: Project): Milestone[] {
  const s = startIn(p);
  const span = Math.max(6, p.dueIn - s);
  return STEPS.map((title, i) => {
    const at = Math.round(s + (span * i) / (STEPS.length - 1));
    return { id: `${p.id}-m${i}`, projectId: p.id, title, at, done: at < 0 && p.progress >= (i / (STEPS.length - 1)) * 100 - 5 };
  });
}

export const taskStats = (tasks: Task[]) => ({
  total: tasks.length,
  done: tasks.filter((t) => t.status === 'done').length,
  overdue: tasks.filter((t) => t.status !== 'done' && t.dueIn < 0).length,
  hours: tasks.reduce((a, t) => a + t.estimate, 0),
});

export const shortDate = (offset: number) => day(offset).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

/** Project name with a progress bar, used in several lists. */
export function ProjectProgress({ p, className }: { p: Project; className?: string }) {
  return (
    <div className={cn('min-w-0', className)}>
      <div className="flex items-center justify-between gap-2 text-sm">
        <Link to={`/projects/details?id=${p.id}`} className="truncate font-medium text-fg hover:text-link">{p.name}</Link>
        <span className="tabular-nums text-fg-muted">{p.progress}%</span>
      </div>
      <Progress value={p.progress} size="sm" tone={p.status === 'At risk' ? 'danger' : p.progress === 100 ? 'success' : 'primary'} className="mt-1.5" />
    </div>
  );
}
