"use client";

import { useEffect } from "react";
import { useResolvedTheme } from "@/hooks/use-preferences";

/** Keeps the <html> dark class in step with the chosen theme (the inline script in layout.tsx handles first paint). */
export function ThemeSync() {
  const theme = useResolvedTheme();
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);
  return null;
}
