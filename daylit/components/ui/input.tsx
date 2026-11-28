import * as React from "react";
import { cn } from "@/lib/utils";

export const fieldClass =
  "w-full rounded-control border border-input bg-card px-3 text-[14px] text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-subtle focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:opacity-50 aria-[invalid=true]:border-destructive";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input(
  { className, type = "text", ...props },
  ref,
) {
  return <input ref={ref} type={type} className={cn(fieldClass, "h-9", className)} {...props} />;
});
