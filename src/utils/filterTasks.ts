import type { Category, Priority, Task } from '../types';

export type StatusFilter = 'all' | 'active' | 'completed';
export type SortKey = 'due' | 'priority' | 'created';

export interface TaskFilters {
  category: Category | 'all';
  status: StatusFilter;
  priority: Priority | 'all';
  tag: string | null;
  query: string;
  sort: SortKey;
}

export const DEFAULT_FILTERS: TaskFilters = {
  category: 'all',
  status: 'active',
  priority: 'all',
  tag: null,
  query: '',
  sort: 'due',
};

const PRIORITY_ORDER: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

function compareDue(a: Task, b: Task): number {
  if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
  if (a.dueDate) return -1; // 期限ありを先に
  if (b.dueDate) return 1;
  return 0;
}

const comparators: Record<SortKey, (a: Task, b: Task) => number> = {
  due: (a, b) => compareDue(a, b) || PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority],
  priority: (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || compareDue(a, b),
  created: (a, b) => b.createdAt.localeCompare(a.createdAt),
};

export function filterTasks(tasks: Task[], f: TaskFilters): Task[] {
  const q = f.query.trim().toLowerCase();
  const result = tasks.filter((t) => {
    if (f.category !== 'all' && t.category !== f.category) return false;
    if (f.status === 'active' && t.completed) return false;
    if (f.status === 'completed' && !t.completed) return false;
    if (f.priority !== 'all' && t.priority !== f.priority) return false;
    if (f.tag && !t.tags.includes(f.tag)) return false;
    if (q) {
      const haystack = [t.title, t.memo ?? '', ...t.tags].join('\n').toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
  // 未完了を先、完了を後に。その中で指定の並び順
  return result.sort(
    (a, b) => Number(a.completed) - Number(b.completed) || comparators[f.sort](a, b),
  );
}

export function collectTags(tasks: Task[]): string[] {
  return Array.from(new Set(tasks.flatMap((t) => t.tags))).sort((a, b) => a.localeCompare(b, 'ja'));
}

/** ローカル日付の 'YYYY-MM-DD' */
export function todayString(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isOverdue(task: Task, today = todayString()): boolean {
  return !task.completed && !!task.dueDate && task.dueDate < today;
}
