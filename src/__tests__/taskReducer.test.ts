import { describe, expect, it } from 'vitest';
import { taskReducer } from '../store/taskReducer';
import type { Task, TaskInput } from '../types';

const input = (over: Partial<TaskInput> = {}): TaskInput => ({
  title: '買い物',
  priority: 'medium',
  category: 'private',
  tags: [],
  ...over,
});

const add = (state: Task[], id: string, over: Partial<TaskInput> = {}) =>
  taskReducer(state, { type: 'add', id, now: '2026-01-01T00:00:00.000Z', input: input(over) });

describe('taskReducer', () => {
  it('adds a task with normalized fields', () => {
    const [t] = add([], 'a', { title: '  牛乳  ', memo: '  ', tags: [' 買い物 ', '買い物', ''] });
    expect(t).toMatchObject({ id: 'a', title: '牛乳', memo: undefined, tags: ['買い物'], completed: false });
  });

  it('ignores tasks with an empty title', () => {
    expect(add([], 'a', { title: '   ' })).toEqual([]);
  });

  it('updates, toggles and deletes', () => {
    let s = add([], 'a');
    s = taskReducer(s, { type: 'update', id: 'a', now: 'n2', input: input({ title: '会議', category: 'work' }) });
    expect(s[0]).toMatchObject({ title: '会議', category: 'work', updatedAt: 'n2' });
    s = taskReducer(s, { type: 'toggle', id: 'a', now: 'n3' });
    expect(s[0].completed).toBe(true);
    s = taskReducer(s, { type: 'delete', id: 'a' });
    expect(s).toEqual([]);
  });
});
