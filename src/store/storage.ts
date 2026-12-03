import type { Task } from '../types';

export const STORAGE_KEY = 'task-app/v1';

function isTask(value: unknown): value is Task {
  if (!value || typeof value !== 'object') return false;
  const t = value as Record<string, unknown>;
  return (
    typeof t.id === 'string' &&
    typeof t.title === 'string' &&
    typeof t.completed === 'boolean' &&
    (t.category === 'private' || t.category === 'work') &&
    (t.priority === 'high' || t.priority === 'medium' || t.priority === 'low') &&
    Array.isArray(t.tags)
  );
}

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isTask) : [];
  } catch {
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // 容量超過やプライベートブラウズでは保存できないことがある
  }
}
