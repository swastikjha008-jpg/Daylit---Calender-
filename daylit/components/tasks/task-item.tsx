"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRightLeft, ArrowUp, ChevronsUp, Minus, Pencil, Trash2, ChevronDown, type LucideIcon } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { ItemMenu } from "@/components/ui/item-menu";
import { toggleTask } from "@/hooks/use-tasks";
import { PRIORITY_META } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Task, TaskPriority } from "@/types/task";

// Priority is shown with a word and a shape, never by colour alone.
const PRIORITY_ICON: Record<TaskPriority, LucideIcon> = { high: ChevronsUp, medium: Minus, low: ChevronDown };

export function TaskItem({
  task,
  isFirst,
  isLast,
  canReorder,
  onEdit,
  onMove,
  onMoveDate,
  onDelete,
}: {
  task: Task;
  isFirst: boolean;
  isLast: boolean;
  canReorder: boolean;
  onEdit: () => void;
  onMove: (direction: "up" | "down") => void;
  onMoveDate: () => void;
  onDelete: () => void;
}) {
  const reduce = useReducedMotion();
  const PriorityIcon = PRIORITY_ICON[task.priority];
  return (
    <motion.li
      layout={reduce ? false : "position"}
      initial={reduce ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, x: -8 }}
      transition={{ type: "spring", stiffness: 500, damping: 40 }}
      className="group flex items-start gap-3 rounded-control px-1.5 py-2 hover:bg-foreground/[0.04]"
    >
      <Checkbox className="mt-0.5" checked={task.completed} onCheckedChange={() => toggleTask(task.id)} aria-label={`Mark “${task.title}” as ${task.completed ? "not done" : "done"}`} />
      <div className="min-w-0 flex-1">
        <p className={cn("break-words text-[13.5px] leading-snug transition-[color,opacity] duration-200", task.completed && "text-muted-foreground line-through decoration-foreground/30")}>
          {task.title}
        </p>
        {task.description && <p className="mt-0.5 line-clamp-2 text-[12px] leading-relaxed text-muted-foreground">{task.description}</p>}
        <p className={cn("mt-1 inline-flex items-center gap-0.5 text-[11px] font-medium", task.priority === "high" && !task.completed ? "text-sun-text" : "text-muted-foreground")}>
          <PriorityIcon aria-hidden className="size-3" /> {PRIORITY_META[task.priority].label}
          <span className="sr-only"> priority</span>
        </p>
      </div>
      <ItemMenu label={`Actions for ${task.title}`}>
        <DropdownMenuItem onSelect={onEdit}>
          <Pencil /> Edit
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onMoveDate}>
          <ArrowRightLeft /> Move to another date…
        </DropdownMenuItem>
        {canReorder && (
          <>
            <DropdownMenuItem disabled={isFirst} onSelect={() => onMove("up")}>
              <ArrowUp /> Move up
            </DropdownMenuItem>
            <DropdownMenuItem disabled={isLast} onSelect={() => onMove("down")}>
              <ArrowDown /> Move down
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive onSelect={onDelete}>
          <Trash2 /> Delete
        </DropdownMenuItem>
      </ItemMenu>
    </motion.li>
  );
}
