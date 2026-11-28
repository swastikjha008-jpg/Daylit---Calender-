"use client";

import { useHeldValue } from "@/hooks/use-held-value";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Field, fieldAria } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createNote, saveNote } from "@/hooks/use-notes";
import { hasErrors, validateNoteDraft, type NoteErrors } from "@/lib/validation";
import type { Note } from "@/types/note";

export type NoteDialogState = { mode: "create"; date: string } | { mode: "edit"; note: Note } | null;

export function NoteEditor({ state, onClose }: { state: NoteDialogState; onClose: () => void }) {
  const shown = useHeldValue(state);
  return (
    <Dialog open={state !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent title={shown?.mode === "edit" ? "Edit note" : "New note"} description="Notes stay on this device.">
        {shown && <NoteForm key={shown.mode === "edit" ? shown.note.id : `new-${shown.date}`} state={shown} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

function NoteForm({ state, onClose }: { state: NonNullable<NoteDialogState>; onClose: () => void }) {
  const uid = useId();
  const [title, setTitle] = useState(state.mode === "edit" ? state.note.title : "");
  const [content, setContent] = useState(state.mode === "edit" ? state.note.content : "");
  const [errors, setErrors] = useState<NoteErrors>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validateNoteDraft({ title, content });
    if (hasErrors(found)) return setErrors(found);
    if (state.mode === "edit") saveNote(state.note.id, { title, content });
    else createNote(state.date, { title, content });
    onClose();
  };

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <DialogBody className="grid gap-4">
        <Field label="Title" htmlFor={`${uid}-title`} error={errors.title}>
          <Input {...fieldAria(`${uid}-title`, errors.title)} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Optional" autoFocus autoComplete="off" />
        </Field>
        <Field label="Note" htmlFor={`${uid}-content`} error={errors.content}>
          <Textarea {...fieldAria(`${uid}-content`, errors.content)} value={content} onChange={(e) => { setContent(e.target.value); setErrors({}); }} className="min-h-40" placeholder="What do you want to remember about this day?" />
        </Field>
      </DialogBody>
      <DialogFooter>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">{state.mode === "edit" ? "Save note" : "Add note"}</Button>
      </DialogFooter>
    </form>
  );
}
