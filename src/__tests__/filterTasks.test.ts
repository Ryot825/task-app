import { describe, expect, it } from 'vitest';
import type { Task } from '../types';
import { DEFAULT_FILTERS, collectTags, filterTasks, isOverdue, type TaskFilters } from '../utils/filterTasks';

let n = 0;
const task = (over: Partial<Task>): Task => ({
  id: String(++n),
  title: 't',
  completed: false,
  priority: 'medium',
  category: 'private',
  tags: [],
  createdAt: `2026-01-0${n}T00:00:00Z`,
  updatedAt: '',
  ...over,
});

const tasks = [
  task({ title: '牛乳を買う', category: 'private', tags: ['買い物'], dueDate: '2026-03-02', priority: 'low' }),
  task({ title: '資料作成', category: 'work', tags: ['会議'], dueDate: '2026-03-01', priority: 'high' }),
  task({ title: '経費精算', category: 'work', memo: '領収書をまとめる', completed: true }),
  task({ title: 'ジム', category: 'private', priority: 'high' }),
];

const run = (f: Partial<TaskFilters>) => filterTasks(tasks, { ...DEFAULT_FILTERS, status: 'all', ...f }).map((t) => t.title);

describe('filterTasks', () => {
  it('filters by category (private / work)', () => {
    expect(run({ category: 'work' })).toEqual(['資料作成', '経費精算']);
    expect(run({ category: 'private' })).toEqual(['牛乳を買う', 'ジム']);
  });

  it('filters by status', () => {
    expect(run({ status: 'active' })).not.toContain('経費精算');
    expect(run({ status: 'completed' })).toEqual(['経費精算']);
  });

  it('filters by priority and tag', () => {
    expect(run({ priority: 'high' })).toEqual(['資料作成', 'ジム']);
    expect(run({ tag: '買い物' })).toEqual(['牛乳を買う']);
  });

  it('searches title, memo and tags case-insensitively', () => {
    expect(run({ query: '領収書' })).toEqual(['経費精算']);
    expect(run({ query: '会議' })).toEqual(['資料作成']);
  });

  it('sorts by due date, puts undated after dated and completed last', () => {
    expect(run({ sort: 'due' })).toEqual(['資料作成', '牛乳を買う', 'ジム', '経費精算']);
    expect(run({ sort: 'priority' })).toEqual(['資料作成', 'ジム', '牛乳を買う', '経費精算']);
  });

  it('collects unique tags and detects overdue', () => {
    expect(collectTags(tasks)).toEqual(expect.arrayContaining(['買い物', '会議']));
    expect(isOverdue(tasks[0], '2026-03-03')).toBe(true);
    expect(isOverdue(tasks[0], '2026-03-02')).toBe(false);
  });
});
