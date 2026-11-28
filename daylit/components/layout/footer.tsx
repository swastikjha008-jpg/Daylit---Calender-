import { GITHUB_URL } from "@/lib/constants";
import { GithubMark, Logo } from "./logo";

export function Footer() {
  return (
    <footer className="shrink-0 border-t border-border px-4 py-3 text-[12px] text-muted-foreground lg:px-5">
      <div className="mx-auto flex max-w-[1800px] flex-wrap items-center justify-between gap-x-6 gap-y-1.5">
        <p className="flex items-center gap-2">
          <Logo className="size-4" />
          <span className="font-medium text-foreground">Daylit</span>
          <span aria-hidden>·</span>
          <span>Open source. Your data stays in this browser.</span>
        </p>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>
            Celebrations by the <span className="text-foreground">Magic Calendar</span> component
          </span>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-sm text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            <GithubMark className="size-3.5" /> GitHub
          </a>
        </p>
      </div>
    </footer>
  );
}
