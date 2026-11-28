"use client";

import { Pencil, Pin, PinOff, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { ItemMenu } from "@/components/ui/item-menu";
import { toggleNotePin } from "@/hooks/use-notes";
import { cn } from "@/lib/utils";
import type { Note } from "@/types/note";

export function NoteCard({ note, onEdit, onDelete }: { note: Note; onEdit: () => void; onDelete: () => void }) {
  const name = note.title || "Untitled note";
  return (
    <li className={cn("rounded-panel border bg-card p-3", note.isPinned ? "border-sun/50" : "border-border")}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          {note.isPinned && (
            <p className="mb-0.5 flex items-center gap-1 text-[11px] font-medium text-sun-text">
              <Pin aria-hidden className="size-3" /> Pinned
            </p>
          )}
          <h3 className="truncate text-[14px] font-semibold tracking-[-0.01em]">{name}</h3>
        </div>
        <div className="-mr-1 flex shrink-0 items-center">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-pressed={note.isPinned}
            aria-label={note.isPinned ? `Unpin ${name}` : `Pin ${name}`}
            className="text-muted-foreground"
            onClick={() => toggleNotePin(note.id)}
          >
            {note.isPinned ? <PinOff /> : <Pin />}
          </Button>
          <ItemMenu label={`Actions for ${name}`}>
            <DropdownMenuItem onSelect={onEdit}>
              <Pencil /> Edit
            </DropdownMenuItem>
            <DropdownMenuItem destructive onSelect={onDelete}>
              <Trash2 /> Delete
            </DropdownMenuItem>
          </ItemMenu>
        </div>
      </div>
      {note.content && <p className="mt-1 line-clamp-4 whitespace-pre-wrap text-[13px] leading-relaxed text-muted-foreground">{note.content}</p>}
    </li>
  );
}
