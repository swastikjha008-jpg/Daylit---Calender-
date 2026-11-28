import * as React from "react";
import { cn } from "@/lib/utils";
import { fieldClass } from "./input";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea(
  { className, ...props },
  ref,
) {
  return <textarea ref={ref} className={cn(fieldClass, "min-h-24 resize-y py-2 leading-relaxed", className)} {...props} />;
});
