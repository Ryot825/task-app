import type { Task } from '../types';
import { TaskItem } from './TaskItem';

interface Props {
  tasks: Task[];
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onTagClick: (tag: string) => void;
  emptyMessage: string;
}

export function TaskList({ tasks, onToggle, onEdit, onDelete, onTagClick, emptyMessage }: Props) {
  if (tasks.length === 0) return <p className="empty">{emptyMessage}</p>;
  return (
    <ul className="task-list">
      {tasks.map((t) => (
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
}
