import { useMemo, useState } from 'react';
import { BottomSheet } from './components/BottomSheet';
import { FilterBar } from './components/FilterBar';
import { TaskForm } from './components/TaskForm';
import { TaskList } from './components/TaskList';
import { useTasks } from './store/TaskContext';
import type { Category, Task } from './types';
import { DEFAULT_FILTERS, collectTags, filterTasks, type TaskFilters } from './utils/filterTasks';

type Editing = { mode: 'add' } | { mode: 'edit'; task: Task } | null;

export default function App() {
  const { tasks, addTask, updateTask, toggleTask, deleteTask } = useTasks();
  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);
  const [editing, setEditing] = useState<Editing>(null);

  const visible = useMemo(() => filterTasks(tasks, filters), [tasks, filters]);
  const tags = useMemo(() => collectTags(tasks), [tasks]);
  const counts = useMemo(() => {
    const active = tasks.filter((t) => !t.completed);
    return {
      all: active.length,
      private: active.filter((t) => t.category === 'private').length,
      work: active.filter((t) => t.category === 'work').length,
    } satisfies Record<Category | 'all', number>;
  }, [tasks]);

  const handleDelete = (task: Task) => {
    if (window.confirm(`「${task.title}」を削除しますか？`)) deleteTask(task.id);
  };

  const emptyMessage =
    tasks.length === 0
      ? 'タスクはまだありません。右下の ＋ から追加しましょう。'
      : '条件に合うタスクはありません。';

  return (
    <div className="app">
      <header className="app-header">
        <h1>タスク</h1>
      </header>

      <FilterBar filters={filters} onChange={setFilters} counts={counts} tags={tags} />

      <main>
        <TaskList
          tasks={visible}
          onToggle={toggleTask}
          onEdit={(task) => setEditing({ mode: 'edit', task })}
          onDelete={handleDelete}
          onTagClick={(tag) => setFilters({ ...filters, tag })}
          emptyMessage={emptyMessage}
        />
      </main>

      <button type="button" className="fab" aria-label="タスクを追加" onClick={() => setEditing({ mode: 'add' })}>
        ＋
      </button>

      {editing && (
        <BottomSheet onClose={() => setEditing(null)}>
          <TaskForm
            initial={editing.mode === 'edit' ? editing.task : undefined}
            defaultCategory={filters.category === 'all' ? 'private' : filters.category}
            knownTags={tags}
            onCancel={() => setEditing(null)}
            onSubmit={(input) => {
              if (editing.mode === 'edit') updateTask(editing.task.id, input);
              else addTask(input);
              setEditing(null);
            }}
          />
        </BottomSheet>
      )}
    </div>
  );
}
