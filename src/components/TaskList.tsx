import type { Task } from '../types';
import type { TaskGroup } from '../utils/groupTasks';
import { TaskItem } from './TaskItem';

interface Props {
  tasks: Task[];
  /** 指定すると見出し付きで区分ごとに表示する */
  groups?: TaskGroup[];
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onTagClick: (tag: string) => void;
  emptyMessage: string;
}

export function TaskList({ tasks, groups, onToggle, onEdit, onDelete, onTagClick, emptyMessage }: Props) {
  if (tasks.length === 0) return <p className="empty">{emptyMessage}</p>;

  const renderItems = (items: Task[]) => (
    <ul className="task-list">
      {items.map((t) => (
        <TaskItem
          key={t.id}
          task={t}
          onToggle={() => onToggle(t.id)}
          onEdit={() => onEdit(t)}
          onDelete={() => onDelete(t)}
          onTagClick={onTagClick}
        />
      ))}
    </ul>
  );

  if (!groups) return renderItems(tasks);

  return (
    <div className="task-groups">
      {groups.map((g) => (
        <section key={g.key} className={`task-group group-${g.key}`} aria-labelledby={`group-${g.key}`}>
          <h2 id={`group-${g.key}`} className="group-heading">
            {g.label}
            <span className="count">{g.tasks.length}</span>
          </h2>
          {renderItems(g.tasks)}
        </section>
      ))}
    </div>
  );
}
