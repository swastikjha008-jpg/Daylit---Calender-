"use client";

import { Download, Monitor, Moon, RotateCcw, Sun, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Dialog, DialogBody, DialogContent } from "@/components/ui/dialog";
import { Segmented } from "@/components/ui/segmented";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { eraseAllData, exportData } from "@/hooks/use-data";
import { usePreferences } from "@/hooks/use-preferences";
import type { ThemePreference } from "@/types/preferences";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-3 border-b border-border py-4 first:pt-0 last:border-0 last:pb-0">
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}

function Row({ id, label, hint, children }: { id: string; label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <label htmlFor={id} className="text-[13.5px] font-medium">
          {label}
        </label>
        {hint && <p className="text-[12px] text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

export function SettingsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { preferences: p, update, reset } = usePreferences();
  const [confirmErase, setConfirmErase] = useState(false);

  const download = () => {
    const blob = new Blob([exportData()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `daylit-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent title="Settings" description="Changes apply right away and stay on this device.">
          <DialogBody>
            <Section title="Appearance">
              <Segmented<ThemePreference>
                label="Theme"
                value={p.theme}
                onValueChange={(theme) => update({ theme })}
                className="w-full"
                options={[
                  { value: "light", label: <><Sun /> Light</> },
                  { value: "dark", label: <><Moon /> Dark</> },
                  { value: "system", label: <><Monitor /> System</> },
                ]}
              />
            </Section>

            <Section title="Celebrations">
              <Row id="s-sound" label="Sound" hint="Soft synthesised notes. Browsers keep it silent until you click or press a key.">
                <Switch id="s-sound" checked={p.soundEnabled} onCheckedChange={(soundEnabled) => update({ soundEnabled })} />
              </Row>
              <div className="grid gap-2">
                <label htmlFor="s-volume" className="text-[13.5px] font-medium">
                  Volume
                </label>
                <Slider id="s-volume" aria-label="Volume" min={0} max={100} step={5} disabled={!p.soundEnabled} value={[Math.round(p.volume * 100)]} onValueChange={([v]) => update({ volume: v / 100 })} />
              </div>
              <Row id="s-autoplay" label="Autoplay tour" hint="While you're idle, the calendar tours the world's festivals.">
                <Switch id="s-autoplay" checked={p.celebrationAutoplay} onCheckedChange={(celebrationAutoplay) => update({ celebrationAutoplay })} />
              </Row>
            </Section>

            <Section title="Calendar and clock">
              <Row id="s-week" label="Week starts on">
                <Segmented<"0" | "1"> label="Week starts on" value={String(p.weekStart) as "0" | "1"} onValueChange={(v) => update({ weekStart: v === "1" ? 1 : 0 })} options={[{ value: "0", label: "Sun" }, { value: "1", label: "Mon" }]} />
              </Row>
              <Row id="s-hour" label="Clock format">
                <Segmented<"12" | "24"> label="Clock format" value={p.hour12 ? "12" : "24"} onValueChange={(v) => update({ hour12: v === "12" })} options={[{ value: "12", label: "12h" }, { value: "24", label: "24h" }]} />
              </Row>
              <Row id="s-seconds" label="Show seconds">
                <Switch id="s-seconds" checked={p.showSeconds} onCheckedChange={(showSeconds) => update({ showSeconds })} />
              </Row>
              <Row id="s-done" label="Show completed tasks" hint="The Done filter always shows them.">
                <Switch id="s-done" checked={p.showCompletedTasks} onCheckedChange={(showCompletedTasks) => update({ showCompletedTasks })} />
              </Row>
            </Section>

            <Section title="Your data">
              <p className="text-[12.5px] leading-relaxed text-muted-foreground">Everything lives in this browser. Nothing is sent anywhere.</p>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={download}>
                  <Download /> Export backup
                </Button>
                <Button variant="outline" size="sm" onClick={reset}>
                  <RotateCcw /> Reset preferences
                </Button>
                <Button variant="outline" size="sm" className="text-destructive" onClick={() => setConfirmErase(true)}>
                  <Trash2 /> Erase all data
                </Button>
              </div>
            </Section>
          </DialogBody>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={confirmErase}
        onOpenChange={setConfirmErase}
        title="Erase everything?"
        description="All events, notes, tasks and countdowns on this device will be deleted. Export a backup first if you might want them back."
        confirmLabel="Erase all data"
        onConfirm={() => {
          eraseAllData();
          onOpenChange(false);
        }}
      />
    </>
  );
}
