"use client";

import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tip } from "@/components/ui/tooltip";
import { usePreferences } from "@/hooks/use-preferences";

export function SoundToggle() {
  const { preferences, update } = usePreferences();
  const on = preferences.soundEnabled;
  return (
    <Tip label={on ? "Sound on" : "Sound off"}>
      <Button variant="ghost" size="icon" aria-pressed={on} aria-label="Celebration sounds" onClick={() => update({ soundEnabled: !on })}>
        {on ? <Volume2 /> : <VolumeX />}
      </Button>
    </Tip>
  );
}
