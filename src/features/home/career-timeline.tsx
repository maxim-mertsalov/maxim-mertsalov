"use client";

import { useEffect, useState } from "react";
import { GitBranch, GitCommitHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TimelineEntry } from "./data";

export function CareerTimeline({ entries }: { entries: TimelineEntry[] }) {
  const [activeId, setActiveId] = useState(entries[0]?.id ?? "");

  useEffect(() => {
    if (entries.length === 0) return;
    let rafId = 0;

    const updateActive = () => {
      rafId = 0;
      const triggerY = Math.max(120, window.innerHeight * 0.32);

      let currentId = entries[0].id;
      for (const item of entries) {
        const el = document.getElementById(`commit-${item.id}`);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY) {
          currentId = item.id;
        } else {
          break;
        }
      }

      setActiveId((prev) => (prev === currentId ? prev : currentId));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateActive);
      }
    };

    updateActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [entries]);

  if (entries.length === 0) return null;

  const activeEntry =
    entries.find((item) => item.id === activeId) ?? entries[0];

  const jumpTo = (id: string) => {
    setActiveId(id);
    const el = document.getElementById(`commit-${id}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <section
      id="career"
      className="mx-auto w-full max-w-[1156px] px-5 py-20 md:px-8 md:py-24"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[300px_1fr] lg:gap-12">
        <aside className="lg:sticky lg:top-[84px] lg:self-start">
          <div className="text-fg-subtle flex items-center gap-2 text-xs">
            <GitBranch className="text-accent h-3.5 w-3.5" />
            <span>$ git log --graph --career</span>
          </div>

          <h2 className="text-fg mt-3 text-2xl font-normal tracking-tight">
            Career &amp; Milestones
          </h2>

          <p className="text-fg-muted mt-3 text-xs leading-relaxed">
            From early web development to Rust systems programming, Linux desktop
            internals, bare-metal ESP32 firmware, and commercial IoT engineering.
          </p>

          <div className="border-border bg-bg mt-6 hidden rounded-lg border p-3.5 text-xs lg:block">
            <div className="text-fg-subtle flex items-center justify-between">
              <span>active node</span>
              <span className="text-accent">{activeEntry.hash}</span>
            </div>
            <div className="text-fg mt-1.5 truncate">{activeEntry.title}</div>
            <div className="text-fg-muted mt-0.5 text-[11px]">{activeEntry.period}</div>
          </div>

          <nav
            className="mt-5 hidden space-y-1 lg:block"
            aria-label="Timeline quick jump"
          >
            {entries.map((item) => {
              const isActive = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => jumpTo(item.id)}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors",
                    isActive
                      ? "bg-hover text-fg"
                      : "text-fg-subtle hover:bg-hover/60 hover:text-fg-muted"
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 shrink-0 rounded-full transition-colors",
                      isActive ? "bg-accent" : "bg-border"
                    )}
                  />
                  <span className="text-fg-subtle shrink-0 text-[11px]">{item.hash}</span>
                  <span className="truncate">{item.title}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="relative border-l border-border pl-6 sm:pl-8">
          <div className="space-y-8">
            {entries.map((item) => {
              const isActive = item.id === activeId;
              return (
                <article
                  key={item.id}
                  id={`commit-${item.id}`}
                  className={cn(
                    "relative rounded-xl border p-5 transition-colors duration-200 sm:p-6",
                    isActive
                      ? "border-accent/50 bg-bg"
                      : "border-border bg-bg/60 hover:border-fg-subtle/60"
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-6 -left-[31px] flex h-3.5 w-3.5 items-center justify-center rounded-full border transition-colors sm:-left-[39px]",
                      isActive
                        ? "border-accent bg-accent/25"
                        : "border-border bg-surface"
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        isActive ? "bg-accent" : "bg-fg-subtle"
                      )}
                    />
                  </span>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-fg-subtle inline-flex items-center gap-1">
                        <GitCommitHorizontal className="h-3.5 w-3.5" />
                        {item.hash}
                      </span>
                      {item.ref && (
                        <span
                          className={cn(
                            "whitespace-nowrap rounded border px-1.5 py-0.5 text-[11px]",
                            isActive
                              ? "border-accent/40 bg-accent/10 text-accent"
                              : "border-border bg-surface text-blue"
                          )}
                        >
                          {item.ref}
                        </span>
                      )}
                    </div>
                    <span className="text-fg-subtle">{item.period}</span>
                  </div>

                  <h3 className="text-fg mt-3 text-base font-normal sm:text-lg">
                    {item.title}
                  </h3>
                  <p className="text-blue mt-0.5 text-xs">{item.org}</p>

                  <p className="text-fg-muted mt-3 text-xs leading-relaxed sm:text-sm">
                    {item.summary}
                  </p>

                  <ul className="text-fg-muted mt-3 space-y-1.5 text-xs leading-relaxed">
                    {item.highlights.map((bullet, idx) => (
                      <li key={idx} className="flex gap-2">
                        <span className="text-fg-subtle select-none">-</span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {item.stack.map((tech) => (
                      <span
                        key={tech}
                        className="border-border bg-surface text-fg-muted whitespace-nowrap rounded border px-2 py-0.5 text-[11px]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
