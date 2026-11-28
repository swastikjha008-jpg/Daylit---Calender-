import type { DateKey } from "./calendar";

export const TASK_PRIORITIES = ["low", "medium", "high"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export interface Task {
  id: string;
  date: DateKey;
  title: string;
  description: string | null;
  priority: TaskPriority;
  completed: boolean;
  completedAt: string | null;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export type TaskInput = Pick<Task, "title" | "description" | "priority">;
export type TaskFilter = "all" | "pending" | "completed";
