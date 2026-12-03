import type { Task, TaskInput } from '../types';

export type TaskAction =
  | { type: 'add'; input: TaskInput; id: string; now: string }
  | { type: 'update'; id: string; input: TaskInput; now: string }
  | { type: 'toggle'; id: string; now: string }
  | { type: 'delete'; id: string };

export function normalizeInput(input: TaskInput): TaskInput {
  const tags = Array.from(new Set(input.tags.map((t) => t.trim()).filter(Boolean)));
  const memo = input.memo?.trim();
  return {
    title: input.title.trim(),
    memo: memo || undefined,
    dueDate: input.dueDate || undefined,
    priority: input.priority,
    category: input.category,
    tags,
  };
}

export function taskReducer(state: Task[], action: TaskAction): Task[] {
  switch (action.type) {
    case 'add': {
      const input = normalizeInput(action.input);
      if (!input.title) return state;
      return [
        { ...input, id: action.id, completed: false, createdAt: action.now, updatedAt: action.now },
        ...state,
      ];
    }
    case 'update': {
      const input = normalizeInput(action.input);
      if (!input.title) return state;
      return state.map((t) => (t.id === action.id ? { ...t, ...input, updatedAt: action.now } : t));
    }
    case 'toggle':
      return state.map((t) =>
        t.id === action.id ? { ...t, completed: !t.completed, updatedAt: action.now } : t,
      );
    case 'delete':
      return state.filter((t) => t.id !== action.id);
  }
}
