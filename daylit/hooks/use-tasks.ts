"use client";

import { useMemo } from "react";
import { STORAGE_KEYS } from "@/lib/constants";
import { createCollectionStore } from "@/lib/storage";
import { nextOrder, sortTasks } from "@/lib/task-utils";
import { newId, nowIso } from "@/lib/utils";
import { isTask } from "@/lib/validation";
import type { Task, TaskInput } from "@/types/task";
import { usePersistedValue } from "./use-local-storage";

export const tasksStore = createCollectionStore<Task>(STORAGE_KEYS.tasks, isTask);

export function createTask(date: string, input: TaskInput): Task {
  const now = nowIso();
  let task!: Task;
  tasksStore.set((prev) => {
    task = {
      id: newId(),
      date,
      title: input.title.trim(),
      description: input.description?.trim() ? input.description.trim() : null,
      priority: input.priority,
      completed: false,
      completedAt: null,
      order: nextOrder(prev.filter((t) => t.date === date)),
      createdAt: now,
      updatedAt: now,
    };
    return [...prev, task];
  });
  return task;
}

export function saveTask(id: string, input: TaskInput) {
  const updatedAt = nowIso();
  tasksStore.set((prev) =>
    prev.map((t) =>
      t.id === id
        ? { ...t, title: input.title.trim(), description: input.description?.trim() ? input.description.trim() : null, priority: input.priority, updatedAt }
        : t,
    ),
  );
}

export function toggleTask(id: string) {
  const now = nowIso();
  tasksStore.set((prev) =>
    prev.map((t) => (t.id === id ? { ...t, completed: !t.completed, completedAt: t.completed ? null : now, updatedAt: now } : t)),
  );
}

export function deleteTask(id: string) {
  tasksStore.set((prev) => prev.filter((t) => t.id !== id));
}

/** Swap a task with its neighbour on the same day, then renumber that day so orders stay 0..n-1. */
export function moveTask(id: string, direction: "up" | "down") {
  tasksStore.set((prev) => {
    const task = prev.find((t) => t.id === id);
    if (!task) return prev;
    const day = sortTasks(prev.filter((t) => t.date === task.date));
    const i = day.findIndex((t) => t.id === id);
    const j = direction === "up" ? i - 1 : i + 1;
    if (j < 0 || j >= day.length) return prev;
    [day[i], day[j]] = [day[j], day[i]];
    const orderOf = new Map(day.map((t, index) => [t.id, index]));
    const now = nowIso();
    return prev.map((t) => (orderOf.has(t.id) && orderOf.get(t.id) !== t.order ? { ...t, order: orderOf.get(t.id) as number, updatedAt: now } : t));
  });
}

/** Move tasks to another date; they join the end of that day's list. */
export function moveTasksToDate(ids: readonly string[], date: string) {
  const wanted = new Set(ids);
  const now = nowIso();
  tasksStore.set((prev) => {
    let order = nextOrder(prev.filter((t) => t.date === date));
    const moving = sortTasks(prev.filter((t) => wanted.has(t.id) && t.date !== date));
    if (!moving.length) return prev;
    const newOrder = new Map(moving.map((t) => [t.id, order++]));
    return prev.map((t) => (newOrder.has(t.id) ? { ...t, date, order: newOrder.get(t.id) as number, updatedAt: now } : t));
  });
}

export function useTasks() {
  const tasks = usePersistedValue(tasksStore);
  const byDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const t of tasks) {
      const list = map.get(t.date);
      if (list) list.push(t);
      else map.set(t.date, [t]);
    }
    map.forEach((list, key) => map.set(key, sortTasks(list)));
    return map;
  }, [tasks]);
  return { tasks, byDate };
}
