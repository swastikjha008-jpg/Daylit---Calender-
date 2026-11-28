"use client";

import { TriangleAlert, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStorageStatus } from "@/hooks/use-local-storage";
import { storageStatus } from "@/lib/storage";

/** Tells the person when something couldn't be saved or read, instead of failing silently. */
export function StorageBanner() {
  const { writeError, recovered } = useStorageStatus();
  const messages: string[] = [];
  if (writeError === "unavailable") messages.push("Your browser is blocking storage, so changes won't be saved after you close this tab.");
  if (writeError === "quota") messages.push("Browser storage is full. New changes aren't being saved. Export a backup and free some space.");
  if (writeError === "unknown") messages.push("Something went wrong while saving. Your latest changes may not be kept.");
  const hasRecovered = recovered > 0;
  if (hasRecovered) messages.push(`${recovered} saved ${recovered === 1 ? "item" : "items"} couldn't be read. A copy was kept aside in this browser rather than deleted.`);
  if (!messages.length) return null;
  return (
    <div role="status" className="border-b border-sun/40 bg-sun-soft px-4 py-2 text-[13px]">
      <div className="mx-auto flex max-w-[1800px] items-start gap-2">
        <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-sun-text" />
        <p className="flex-1">{messages.join(" ")}</p>
        {hasRecovered && !writeError && (
          <Button variant="ghost" size="icon-sm" aria-label="Dismiss" className="-my-1" onClick={storageStatus.dismissRecovered}>
            <X />
          </Button>
        )}
      </div>
    </div>
  );
}
