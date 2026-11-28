import * as React from "react";
import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-panel border border-dashed border-border px-4 py-7 text-center">
      <span className="mb-1 grid size-9 place-items-center rounded-full bg-sun-soft text-sun-text">
        <Icon aria-hidden className="size-[18px]" />
      </span>
      <p className="text-[13px] font-medium">{title}</p>
      {description && <p className="max-w-[24ch] text-[12px] leading-relaxed text-muted-foreground">{description}</p>}
      {children && <div className="mt-2.5">{children}</div>}
    </div>
  );
}
