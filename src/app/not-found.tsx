import type { Metadata } from "next";
import { ArrowUpRight, Terminal } from "lucide-react";
import { ShellLink } from "@components/shell/shell-link";

export const metadata: Metadata = {
  title: "404 · Not Found",
};

export default function NotFound() {
  return (
    <div className="flex h-full min-h-[60dvh] w-full items-center justify-center p-6">
      <div className="border-border bg-bg w-full max-w-md rounded-xl border p-6 text-xs">
        <div className="text-fg-subtle flex items-center gap-2 text-[11px]">
          <Terminal className="text-red h-3.5 w-3.5" />
          <span>status :: 404</span>
        </div>

        <h1 className="text-fg mt-3 text-lg font-normal">
          <span className="text-blue">&gt;</span> Not Found
        </h1>

        <p className="text-comment mt-2 leading-relaxed">
          {"// Could not find the requested resource."}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          <ShellLink
            href="/"
            className="border-border bg-surface text-fg hover:border-accent/60 inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs transition-colors"
          >
            <span>_hello</span>
            <ArrowUpRight className="h-3 w-3" />
          </ShellLink>

          <ShellLink
            href="/projects"
            className="border-border bg-surface text-fg-muted hover:text-fg inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs transition-colors"
          >
            <span>_projects</span>
            <ArrowUpRight className="h-3 w-3" />
          </ShellLink>
        </div>
      </div>
    </div>
  );
}
