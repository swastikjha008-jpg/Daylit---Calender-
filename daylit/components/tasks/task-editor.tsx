"use client";

import { useHeldValue } from "@/hooks/use-held-value";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Field, fieldAria } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { saveTask } from "@/hooks/use-tasks";
import { PRIORITY_META } from "@/lib/constants";
import { hasErrors, isPriority, validateTaskDraft, type TaskErrors } from "@/lib/validation";
import { TASK_PRIORITIES, type Task, type TaskPriority } from "@/types/task";

export function TaskEditor({ task, onClose }: { task: Task | null; onClose: () => void }) {
  const shown = useHeldValue(task);
  return (
    <Dialog open={task !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent title="Edit task">{shown && <TaskForm key={shown.id} task={shown} onClose={onClose} />}</DialogContent>
    </Dialog>
  );
}

function TaskForm({ task, onClose }: { task: Task; onClose: () => void }) {
  const uid = useId();
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? "");
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [errors, setErrors] = useState<TaskErrors>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validateTaskDraft({ title, description, priority });
    if (hasErrors(found)) return setErrors(found);
    saveTask(task.id, { title, description: description || null, priority });
    onClose();
  };

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <DialogBody className="grid gap-4">
        <Field label="Title" htmlFor={`${uid}-title`} error={errors.title}>
          <Input {...fieldAria(`${uid}-title`, errors.title)} value={title} onChange={(e) => { setTitle(e.target.value); setErrors({}); }} autoFocus autoComplete="off" />
        </Field>
        <Field label="Priority" htmlFor={`${uid}-priority`}>
          <Select id={`${uid}-priority`} value={priority} onChange={(e) => isPriority(e.target.value) && setPriority(e.target.value)}>
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_META[p].label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Details" htmlFor={`${uid}-desc`} error={errors.description}>
          <Textarea {...fieldAria(`${uid}-desc`, errors.description)} value={description} onChange={(e) => setDescription(e.target.value)} className="min-h-24" placeholder="Optional" />
        </Field>
      </DialogBody>
      <DialogFooter>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Save task</Button>
      </DialogFooter>
    </form>
  );
}
