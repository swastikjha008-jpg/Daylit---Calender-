"use client";

import { Plus, StickyNote } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { deleteNote } from "@/hooks/use-notes";
import type { Note } from "@/types/note";
import { NoteCard } from "./note-card";
import type { NoteDialogState } from "./note-editor";

export function NoteList({
  date,
  notes,
  onOpenDialog,
}: {
  date: string;
  notes: readonly Note[];
  onOpenDialog: (state: NonNullable<NoteDialogState>) => void;
}) {
  const [pending, setPending] = useState<Note | null>(null);
  return (
    <div className="grid gap-2.5">
      <Button variant="outline" size="sm" className="justify-self-start" onClick={() => onOpenDialog({ mode: "create", date })}>
        <Plus /> New note
      </Button>
      {notes.length === 0 ? (
        <EmptyState icon={StickyNote} title="No notes yet" description="Jot down anything you want to remember about this day." />
      ) : (
        <ul className="grid gap-2">
          {notes.map((n) => (
            <NoteCard key={n.id} note={n} onEdit={() => onOpenDialog({ mode: "edit", note: n })} onDelete={() => setPending(n)} />
          ))}
        </ul>
      )}
      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
        title="Delete this note?"
        description="This can't be undone."
        onConfirm={() => pending && deleteNote(pending.id)}
      />
    </div>
  );
}
