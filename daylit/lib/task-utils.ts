import type { Task, TaskFilter } from "@/types/task";

export interface TaskProgress {
  total: number;
  done: number;
  /** 0 to 1 */
  ratio: number;
}

export function taskProgress(tasks: readonly Pick<Task, "completed">[]): TaskProgress {
  const total = tasks.length;
  const done = tasks.filter((t) => t.completed).length;
  return { total, done, ratio: total === 0 ? 0 : done / total };
}

export const sortTasks = <T extends Pick<Task, "order" | "createdAt">>(tasks: readonly T[]): T[] =>
  [...tasks].sort((a, b) => a.order - b.order || a.createdAt.localeCompare(b.createdAt));

export function filterTasks<T extends Pick<Task, "completed">>(tasks: readonly T[], filter: TaskFilter): T[] {
  if (filter === "pending") return tasks.filter((t) => !t.completed);
  if (filter === "completed") return tasks.filter((t) => t.completed);
  return [...tasks];
}

/** Next order value for a day's list. */
export const nextOrder = (tasks: readonly Pick<Task, "order">[]): number =>
  tasks.length ? Math.max(...tasks.map((t) => t.order)) + 1 : 0;
