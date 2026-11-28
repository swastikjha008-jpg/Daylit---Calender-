"use client";

import { Check } from "lucide-react";
import { EVENT_COLORS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function ColorPicker({ value, onChange, label = "Colour" }: { value: string; onChange: (color: string) => void; label?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {EVENT_COLORS.map((c) => {
        const on = c.value.toLowerCase() === value.toLowerCase();
        return (
          <button
            key={c.value}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={c.name}
            title={c.name}
            onClick={() => onChange(c.value)}
            className={cn(
              "grid size-7 place-items-center rounded-full outline-none ring-offset-2 ring-offset-card transition-transform focus-visible:ring-2 focus-visible:ring-ring active:scale-90",
              on && "ring-2 ring-foreground/70",
            )}
            style={{ background: c.value }}
          >
            {on && <Check aria-hidden className="size-3.5 text-white mix-blend-normal drop-shadow-[0_1px_1px_rgb(0_0_0/0.4)]" strokeWidth={3} />}
          </button>
        );
      })}
    </div>
  );
}
