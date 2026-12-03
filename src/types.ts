export type Priority = 'high' | 'medium' | 'low';
export type Category = 'private' | 'work';

export interface Task {
  id: string;
  title: string;
  memo?: string;
  completed: boolean;
  /** 'YYYY-MM-DD' */
  dueDate?: string;
  priority: Priority;
  category: Category;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export type TaskInput = Pick<Task, 'title' | 'memo' | 'dueDate' | 'priority' | 'category' | 'tags'>;

export const CATEGORY_LABELS: Record<Category, string> = {
  private: 'プライベート',
  work: '仕事',
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  high: '高',
  medium: '中',
  low: '低',
};
