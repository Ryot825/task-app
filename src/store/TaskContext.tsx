import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import type { Task, TaskInput } from '../types';
import { loadTasks, saveTasks } from './storage';
import { taskReducer } from './taskReducer';

interface TaskContextValue {
  tasks: Task[];
  addTask: (input: TaskInput) => void;
  updateTask: (id: string, input: TaskInput) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
}

const TaskContext = createContext<TaskContextValue | null>(null);

const now = () => new Date().toISOString();

export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, dispatch] = useReducer(taskReducer, undefined, loadTasks);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const value = useMemo<TaskContextValue>(
    () => ({
      tasks,
      addTask: (input) => dispatch({ type: 'add', input, id: crypto.randomUUID(), now: now() }),
      updateTask: (id, input) => dispatch({ type: 'update', id, input, now: now() }),
      toggleTask: (id) => dispatch({ type: 'toggle', id, now: now() }),
      deleteTask: (id) => dispatch({ type: 'delete', id }),
    }),
    [tasks],
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks(): TaskContextValue {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTasks must be used within TaskProvider');
  return ctx;
}
