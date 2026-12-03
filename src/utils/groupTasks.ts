import type { Task } from '../types';
import { todayString } from './filterTasks';

export type DueGroupKey = 'overdue' | 'today' | 'tomorrow' | 'thisWeek' | 'later' | 'none' | 'done';

export interface TaskGroup {
  key: DueGroupKey;
  label: string;
  tasks: Task[];
}

export const DUE_GROUP_LABELS: Record<DueGroupKey, string> = {
  overdue: '期限切れ',
  today: '今日',
  tomorrow: '明日',
  thisWeek: '今週',
  later: '来週以降',
  none: '期限なし',
  done: '完了',
};

const ORDER: DueGroupKey[] = ['overdue', 'today', 'tomorrow', 'thisWeek', 'later', 'none', 'done'];

/** 'YYYY-MM-DD' をローカル日付として扱い、days 日後の 'YYYY-MM-DD' を返す */
export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number);
  return todayString(new Date(y, m - 1, d + days));
}

/** 週は月曜始まり。today を含む週の日曜日 */
export function endOfWeek(today: string): string {
  const [y, m, d] = today.split('-').map(Number);
  const day = new Date(y, m - 1, d).getDay(); // 0 = 日曜
  return addDays(today, (7 - day) % 7);
}

export function dueGroupOf(task: Task, today: string): DueGroupKey {
  if (task.completed) return 'done';
  const due = task.dueDate;
  if (!due) return 'none';
  if (due < today) return 'overdue';
  if (due === today) return 'today';
  if (due === addDays(today, 1)) return 'tomorrow';
  if (due <= endOfWeek(today)) return 'thisWeek';
  return 'later';
}

/** 並び順を保ったまま期限の区分ごとに分ける。空の区分は返さない */
export function groupTasksByDue(tasks: Task[], today = todayString()): TaskGroup[] {
  const buckets = new Map<DueGroupKey, Task[]>(ORDER.map((k) => [k, []]));
  for (const t of tasks) buckets.get(dueGroupOf(t, today))!.push(t);
  return ORDER.filter((k) => buckets.get(k)!.length > 0).map((key) => ({
    key,
    label: DUE_GROUP_LABELS[key],
    tasks: buckets.get(key)!,
  }));
}
