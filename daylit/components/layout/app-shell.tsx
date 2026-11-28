"use client";

import { useEffect, useMemo, useState } from "react";
import { CountdownWatcher } from "@/components/countdown/countdown-watcher";
import { SettingsDialog } from "@/components/settings/settings-dialog";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useCalendarController } from "@/hooks/use-calendar";
import { Footer } from "./footer";
import { Header } from "./header";
import { StorageBanner } from "./storage-banner";
import { ThemeSync } from "./theme-sync";
import { Workspace } from "./workspace";
import { WorkspaceContext } from "./workspace-context";

export function AppShell() {
  const controller = useCalendarController();
  const { handleRef, todayKey, selectedKey, selectDate, playEffect, goToday } = controller;
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);

  // Browsers keep Web Audio silent until a gesture. Any click or key press on the page unlocks the calendar's sound.
  useEffect(() => {
    const unlock = () => handleRef.current?.unlockAudio();
    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [handleRef]);

  const value = useMemo(() => ({ todayKey, selectedKey, selectDate, playEffect }), [todayKey, selectedKey, selectDate, playEffect]);

  return (
    <TooltipProvider>
      <WorkspaceContext.Provider value={value}>
        <ThemeSync />
        <div className="flex min-h-dvh flex-col lg:h-dvh lg:min-h-[780px]">
          <Header onToday={goToday} onOpenSettings={() => setSettingsOpen(true)} />
          <StorageBanner />
          <Workspace
            controller={controller}
            sidebarOpen={sidebarOpen}
            onSidebarOpenChange={setSidebarOpen}
            sheetOpen={sheetOpen}
            onSheetOpenChange={setSheetOpen}
          />
          <Footer />
        </div>
        <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
        <CountdownWatcher onCelebrate={playEffect} />
      </WorkspaceContext.Provider>
    </TooltipProvider>
  );
}
