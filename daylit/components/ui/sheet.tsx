"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;

/** A bottom sheet: the selected-day details on phones and tablets. */
export function SheetContent({
  className,
  children,
  title,
  description,
  ...props
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & { title: string; description?: string }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="dl-overlay fixed inset-0 z-40 bg-black/35" />
      <DialogPrimitive.Content
        className={cn(
          "dl-sheet fixed inset-x-0 bottom-0 z-40 mx-auto flex max-h-[88dvh] w-full max-w-2xl flex-col rounded-t-[22px] border border-b-0 border-border bg-background text-foreground shadow-[0_-12px_60px_-8px_rgb(0_0_0/0.3)] outline-none",
          className,
        )}
        {...props}
      >
        <div aria-hidden className="mx-auto mt-2.5 h-1 w-9 shrink-0 rounded-full bg-foreground/20" />
        <div className="sr-only">
          <DialogPrimitive.Title>{title}</DialogPrimitive.Title>
          <DialogPrimitive.Description>{description ?? title}</DialogPrimitive.Description>
        </div>
        <DialogPrimitive.Close asChild>
          <Button variant="ghost" size="icon-sm" aria-label="Close details" className="absolute right-2.5 top-2">
            <X />
          </Button>
        </DialogPrimitive.Close>
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
