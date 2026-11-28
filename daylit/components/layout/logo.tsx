import { useId } from "react";
import { cn } from "@/lib/utils";

/** The Daylit mark: a calendar with the sun coming up over its horizon. Uses currentColor for the outline. */
export function Logo({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden className={cn("size-7", className)}>
      <defs>
        <linearGradient id={`${uid}-sun`} x1="32" y1="26" x2="32" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFC24B" />
          <stop offset="1" stopColor="#FF7A45" />
        </linearGradient>
        <clipPath id={`${uid}-body`}>
          <rect x="8" y="12" width="48" height="44" rx="12" />
        </clipPath>
      </defs>
      <rect x="8" y="12" width="48" height="44" rx="12" stroke="currentColor" strokeWidth="3" />
      <path d="M21 6v10M43 6v10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M8 25h48" stroke="currentColor" strokeWidth="3" strokeOpacity="0.35" />
      <g clipPath={`url(#${uid}-body)`}>
        <circle cx="32" cy="50" r="12" fill={`url(#${uid}-sun)`} />
        <path d="M8 50h48" stroke="currentColor" strokeWidth="3" strokeOpacity="0.35" />
      </g>
      <path d="M32 30v3M20.5 34.5l2 2M43.5 34.5l-2 2" stroke="#FFB23F" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function Brand({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Logo />
      <span className="text-[17px] font-semibold tracking-[-0.03em]">Daylit</span>
    </span>
  );
}

export function GithubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden fill="currentColor" className={cn("size-4", className)}>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.5 7.5 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}
