/** Filtering, sorting and counting for the task manager. Pure functions, covered by tests. */
import type { Task, TaskStatus } from './data';

export type DueFilter = 'all' | 'overdue' | 'today' | 'week' | 'later';
export type TaskSort = 'due' | 'priority' | 'status' | 'updated';
export interface TaskFilters {
  search: string;
  /** "active" is in progress plus in review. */
  status: 'all' | 'active' | TaskStatus;
  priority: 'all' | Task['priority'];
  assignee: string;
  due: DueFilter;
}
export const NO_FILTERS: TaskFilters = { search: '', status: 'all', priority: 'all', assignee: 'all', due: 'all' };
export const DUE_FILTERS: Record<DueFilter, string> = { all: 'Any due date', overdue: 'Overdue', today: 'Due today', week: 'Due in 7 days', later: 'Later' };

export const isOverdue = (t: Pick<Task, 'dueIn' | 'status'>) => t.dueIn < 0 && t.status !== 'done';
const isActive = (s: TaskStatus) => s === 'doing' || s === 'review';

export function filterTasks(tasks: Task[], f: TaskFilters): Task[] {
  const q = f.search.trim().toLowerCase();
  return tasks.filter(
    (t) =>
      (!q || t.title.toLowerCase().includes(q) || (t.description ?? '').toLowerCase().includes(q)) &&
      (f.status === 'all' || (f.status === 'active' ? isActive(t.status) : t.status === f.status)) &&
      (f.priority === 'all' || t.priority === f.priority) &&
      (f.assignee === 'all' || t.assignee === f.assignee) &&
      (f.due === 'all' ||
        (f.due === 'overdue' && isOverdue(t)) ||
        (f.due === 'today' && t.dueIn === 0) ||
        (f.due === 'week' && t.dueIn >= 0 && t.dueIn <= 7) ||
        (f.due === 'later' && t.dueIn > 7)),
  );
}

const PRIORITY = { urgent: 0, high: 1, medium: 2, low: 3 };
const STATUS = { todo: 0, doing: 1, review: 2, done: 3 };
export function sortTasks(tasks: Task[], by: TaskSort): Task[] {
  const diff = (a: Task, b: Task) =>
    by === 'priority' ? PRIORITY[a.priority] - PRIORITY[b.priority] : by === 'status' ? STATUS[a.status] - STATUS[b.status] : by === 'updated' ? (b.updatedAt ?? 0) - (a.updatedAt ?? 0) : 0;
  // Due date is the tie-breaker everywhere.
  return [...tasks].sort((a, b) => diff(a, b) || a.dueIn - b.dueIn);
}

export const taskCounts = (tasks: Task[]) => ({
  total: tasks.length,
  pending: tasks.filter((t) => t.status === 'todo').length,
  progress: tasks.filter((t) => isActive(t.status)).length,
  completed: tasks.filter((t) => t.status === 'done').length,
  overdue: tasks.filter(isOverdue).length,
});
