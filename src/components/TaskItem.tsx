import { CATEGORY_LABELS, PRIORITY_LABELS, type Task } from '../types';
import { isOverdue, todayString } from '../utils/filterTasks';

interface Props {
  task: Task;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onTagClick: (tag: string) => void;
}

function formatDue(due: string, today: string): string {
  if (due === today) return '今日';
  const [, m, d] = due.split('-');
  return `${Number(m)}/${Number(d)}`;
}

export function TaskItem({ task, onToggle, onEdit, onDelete, onTagClick }: Props) {
  const today = todayString();
  const overdue = isOverdue(task, today);
  return (
    <li className={`task-item cat-${task.category} ${task.completed ? 'done' : ''}`}>
      <label className="check">
        <input type="checkbox" checked={task.completed} onChange={onToggle} aria-label={`${task.title} を完了にする`} />
        <span className="checkmark" aria-hidden />
      </label>
      <div className="task-body" onClick={onEdit}>
        <div className="task-title">{task.title}</div>
        {task.memo && <div className="task-memo">{task.memo}</div>}
        <div className="task-meta">
          <span className={`badge cat cat-${task.category}`}>{CATEGORY_LABELS[task.category]}</span>
          <span className={`badge prio prio-${task.priority}`}>優先度 {PRIORITY_LABELS[task.priority]}</span>
          {task.dueDate && (
            <span className={`badge due ${overdue ? 'overdue' : ''}`}>
              {overdue ? '期限切れ ' : '期限 '}
              {formatDue(task.dueDate, today)}
            </span>
          )}
          {task.tags.map((t) => (
            <button
              key={t}
              type="button"
              className="chip"
              onClick={(e) => {
                e.stopPropagation();
                onTagClick(t);
              }}
            >
              #{t}
            </button>
          ))}
        </div>
      </div>
      <div className="task-actions">
        <button type="button" className="icon-btn" onClick={onEdit} aria-label={`${task.title} を編集`}>✎</button>
        <button type="button" className="icon-btn danger" onClick={onDelete} aria-label={`${task.title} を削除`}>🗑</button>
      </div>
    </li>
  );
}
