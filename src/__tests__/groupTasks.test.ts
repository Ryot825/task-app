import { describe, expect, it } from 'vitest';
import type { Task } from '../types';
import { addDays, dueGroupOf, endOfWeek, groupTasksByDue } from '../utils/groupTasks';

const task = (title: string, over: Partial<Task> = {}): Task => ({
  id: title,
  title,
  completed: false,
  priority: 'medium',
  category: 'private',
  tags: [],
  createdAt: '',
  updatedAt: '',
  ...over,
});

// 2026-12-03 は木曜日。その週の日曜は 2026-12-06
const TODAY = '2026-12-03';

describe('date helpers', () => {
  it('adds days across month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('finds the Sunday ending the current (Monday-start) week', () => {
    expect(endOfWeek('2026-12-03')).toBe('2026-12-06'); // 木
    expect(endOfWeek('2026-11-30')).toBe('2026-12-06'); // 月
    expect(endOfWeek('2026-12-06')).toBe('2026-12-06'); // 日
  });
});

describe('dueGroupOf', () => {
  it.each([
    ['2026-12-02', 'overdue'],
    [TODAY, 'today'],
    ['2026-12-04', 'tomorrow'],
    ['2026-12-05', 'thisWeek'],
    ['2026-12-06', 'thisWeek'],
    ['2026-12-07', 'later'],
  ] as const)('due %s → %s', (due, group) => {
    expect(dueGroupOf(task('t', { dueDate: due }), TODAY)).toBe(group);
  });

  it('puts undated tasks in none and completed tasks in done', () => {
    expect(dueGroupOf(task('t'), TODAY)).toBe('none');
    expect(dueGroupOf(task('t', { dueDate: '2026-12-01', completed: true }), TODAY)).toBe('done');
  });

  it('on Saturday, tomorrow (Sunday) is tomorrow and Monday is later', () => {
    expect(dueGroupOf(task('t', { dueDate: '2026-12-06' }), '2026-12-05')).toBe('tomorrow');
    expect(dueGroupOf(task('t', { dueDate: '2026-12-07' }), '2026-12-05')).toBe('later');
  });
});

describe('groupTasksByDue', () => {
  it('groups in fixed order, keeps input order inside a group and skips empty groups', () => {
    const tasks = [
      task('済み', { completed: true }),
      task('来月', { dueDate: '2027-01-10' }),
      task('今日A', { dueDate: TODAY }),
      task('遅れ', { dueDate: '2026-11-30' }),
      task('今日B', { dueDate: TODAY }),
      task('いつか'),
    ];
    const groups = groupTasksByDue(tasks, TODAY);
    expect(groups.map((g) => [g.label, g.tasks.map((t) => t.title)])).toEqual([
      ['期限切れ', ['遅れ']],
      ['今日', ['今日A', '今日B']],
      ['来週以降', ['来月']],
      ['期限なし', ['いつか']],
      ['完了', ['済み']],
    ]);
  });
});
