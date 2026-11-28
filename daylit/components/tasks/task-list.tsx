"use client";

import { AnimatePresence } from "framer-motion";
import { ArrowRightLeft, ListTodo, Plus } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Segmented } from "@/components/ui/segmented";
import { Select } from "@/components/ui/select";
import { createTask, deleteTask, moveTask } from "@/hooks/use-tasks";
import { PRIORITY_META } from "@/lib/constants";
import { formatShortDate } from "@/lib/date-utils";
import { filterTasks, taskProgress } from "@/lib/task-utils";
import { isPriority } from "@/lib/validation";
import { TASK_PRIORITIES, type Task, type TaskFilter, type TaskPriority } from "@/types/task";
import { MoveTasksDialog, type MoveTasksState } from "./move-tasks-dialog";
import { TaskEditor } from "./task-editor";
import { TaskItem } from "./task-item";
import { TaskProgress } from "./task-progress";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "completed", label: "Done" },
] as const;

export function TaskList({ date, tasks, showCompleted }: { date: string; tasks: readonly Task[]; showCompleted: boolean }) {
  const uid = useId();
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [error, setError] = useState<string>();
  const [editing, setEditing] = useState<Task | null>(null);
  const [moving, setMoving] = useState<MoveTasksState | null>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);

  const progress = taskProgress(tasks);
  const pending = tasks.filter((t) => !t.completed);
  // "Hide completed" only trims the All view; the Done filter always shows them.
  const base = filter === "all" && !showCompleted ? tasks.filter((t) => !t.completed) : tasks;
  const visible = filterTasks(base, filter);
  const canReorder = filter === "all" && showCompleted;

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return setError("Type a task first.");
    createTask(date, { title, description: null, priority });
    setTitle("");
    setError(undefined);
  };

  return (
    <div className="grid gap-3">
      <form onSubmit={add} noValidate className="grid gap-1.5">
        <div className="flex gap-2">
          <Input
            id={`${uid}-add`}
            aria-label="New task"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${uid}-err` : undefined}
            value={title}
            onChange={(e) => { setTitle(e.target.value); setError(undefined); }}
            placeholder="Add a task…"
            autoComplete="off"
          />
          <Select aria-label="Priority" className="w-[5.5rem] shrink-0 px-2.5" value={priority} onChange={(e) => isPriority(e.target.value) && setPriority(e.target.value)}>
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_META[p].label}
              </option>
            ))}
          </Select>
          <Button type="submit" size="icon" aria-label="Add task" variant="sun">
            <Plus />
          </Button>
        </div>
        {error && (
          <p id={`${uid}-err`} role="alert" className="text-[12px] text-destructive">
            {error}
          </p>
        )}
      </form>

      <TaskProgress progress={progress} />

      {tasks.length > 0 && <Segmented label="Filter tasks" value={filter} onValueChange={setFilter} options={FILTERS} className="w-full" />}

      {tasks.length === 0 ? (
        <EmptyState icon={ListTodo} title="A clear day" description="Add a task above. Today's list shows up here by default." />
      ) : visible.length === 0 ? (
        <p className="py-4 text-center text-[13px] text-muted-foreground">
          {filter === "completed" ? "Nothing finished yet." : filter === "pending" ? "All done. Nice." : "Completed tasks are hidden."}
        </p>
      ) : (
        <ul className="-mx-1.5 grid">
          <AnimatePresence initial={false}>
            {visible.map((t, i) => (
              <TaskItem
                key={t.id}
                task={t}
                isFirst={i === 0}
                isLast={i === visible.length - 1}
                canReorder={canReorder}
                onEdit={() => setEditing(t)}
                onMove={(dir) => moveTask(t.id, dir)}
                onMoveDate={() => setMoving({ ids: [t.id], from: date, label: `“${t.title}” will move from ${formatShortDate(date)}.` })}
                onDelete={() => setDeleting(t)}
              />
            ))}
          </AnimatePresence>
        </ul>
      )}

      {pending.length > 0 && (
        <Button
          variant="ghost"
          size="sm"
          className="justify-self-start text-muted-foreground"
          onClick={() =>
            setMoving({
              ids: pending.map((t) => t.id),
              from: date,
              label: `${pending.length} unfinished ${pending.length === 1 ? "task" : "tasks"} will move from ${formatShortDate(date)}.`,
            })
          }
        >
          <ArrowRightLeft /> Move {pending.length} unfinished
        </Button>
      )}

      <TaskEditor task={editing} onClose={() => setEditing(null)} />
      <MoveTasksDialog state={moving} onClose={() => setMoving(null)} />
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete this task?"
        description={deleting ? `“${deleting.title}” will be removed. This can't be undone.` : ""}
        onConfirm={() => deleting && deleteTask(deleting.id)}
      />
    </div>
  );
}
