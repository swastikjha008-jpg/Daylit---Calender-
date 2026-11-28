"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tip } from "@/components/ui/tooltip";
import { usePreferences } from "@/hooks/use-preferences";
import type { ThemePreference } from "@/types/preferences";

const ORDER: ThemePreference[] = ["light", "dark", "system"];
const LABEL: Record<ThemePreference, string> = { light: "Light", dark: "Dark", system: "System" };
const ICON = { light: Sun, dark: Moon, system: Monitor } as const;

/** Cycles light, dark, system. The current choice is spoken and shown. */
export function ThemeToggle() {
  const { preferences, update } = usePreferences();
  const theme = preferences.theme;
  const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length];
  const Icon = ICON[theme];
  return (
    <Tip label={`Theme: ${LABEL[theme]}`}>
      <Button variant="ghost" size="icon" aria-label={`Theme: ${LABEL[theme]}. Switch to ${LABEL[next]}`} onClick={() => update({ theme: next })}>
        <Icon />
      </Button>
    </Tip>
  );
}
