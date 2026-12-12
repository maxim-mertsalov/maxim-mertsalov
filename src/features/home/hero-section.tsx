"use client";

import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight, FolderGit2, User } from "lucide-react";
import { unlockAchievement } from "@/lib/achievements";
import type { PublicProfile } from "@/lib/content";
import { ShellLink } from "@components/shell/shell-link";
import { InteractiveTerminal } from "./interactive-terminal";

export function HeroSection({ profile }: { profile: PublicProfile }) {
  const secretRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const onSelectionChange = () => {
      const el = secretRef.current;
      const sel = window.getSelection();
      if (!el || !sel || sel.isCollapsed || sel.rangeCount === 0) return;

      const range = sel.getRangeAt(0);
      if (!range.intersectsNode(el)) return;

      const hiddenRange = document.createRange();
      hiddenRange.selectNodeContents(el);

      const start =
        range.compareBoundaryPoints(Range.START_TO_START, hiddenRange) > 0
          ? range
          : hiddenRange;
      const end =
        range.compareBoundaryPoints(Range.END_TO_END, hiddenRange) < 0
          ? range
          : hiddenRange;

      const intersection = document.createRange();
      try {
        intersection.setStart(start.startContainer, start.startOffset);
        intersection.setEnd(end.endContainer, end.endOffset);
      } catch {
        return;
      }

      if (intersection.toString().trim().length >= 3) {
        unlockAchievement("classified");
      }
    };

    document.addEventListener("selectionchange", onSelectionChange);
    return () =>
      document.removeEventListener("selectionchange", onSelectionChange);
  }, []);

  const scrollToContent = () => {
    const el = document.getElementById("telemetry");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative mx-auto flex min-h-[calc(100dvh-54px)] w-full max-w-[1156px] flex-col justify-between px-5 py-10 md:min-h-[calc(100dvh-var(--frame-inset)*2-54px)] md:px-8 md:py-12">
      <div className="my-auto grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
        <div>
          <p className="text-fg-muted text-sm">
            Hi all. I am{" "}
            <span
              ref={secretRef}
              aria-hidden="true"
              className="text-surface text-xs"
            >
              fighting the Rust borrow checker as we speak.
            </span>
          </p>
          <h1 className="text-fg mt-2 text-4xl font-normal tracking-tight sm:text-5xl">
            {profile.name}
          </h1>
          <h2 className="text-blue mt-3 text-xl font-normal sm:text-2xl">
            &gt; {profile.role}
          </h2>

          <p className="text-fg-muted mt-5 max-w-lg text-sm leading-relaxed">
            {profile.tagline} Building lean backend services, binary protocol
            decoders, bare-metal firmware, and Linux desktop tools.
          </p>

          <div className="mt-8 space-y-1.5 text-xs sm:text-sm">
            <p className="text-fg-subtle">
              {"// "}explore my background on{" "}
              <ShellLink href="/about" className="text-blue hover:underline">
                _about_me
              </ShellLink>
            </p>
            <p className="text-fg-subtle">
              {"// "}source code and active repositories
            </p>
            <p>
              <span className="text-red">const</span>{" "}
              <span className="text-fg">githubLink</span>{" "}
              <span className="text-fg-subtle">=</span>{" "}
              <a
                href={profile.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent mt-0.5 block pl-4 break-words hover:underline sm:mt-0 sm:inline sm:pl-0"
              >
                &quot;{profile.links.github}&quot;
              </a>
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ShellLink
              href="/projects"
              className="border-border bg-surface-raised text-fg hover:border-accent/60 hover:bg-hover inline-flex items-center gap-2 rounded-md border px-4 py-2 text-xs transition-colors"
            >
              <FolderGit2 className="text-accent h-3.5 w-3.5" />
              <span>_projects</span>
            </ShellLink>

            <ShellLink
              href="/about"
              className="border-border bg-bg text-fg-muted hover:border-fg-subtle hover:text-fg inline-flex items-center gap-2 rounded-md border px-4 py-2 text-xs transition-colors"
            >
              <User className="h-3.5 w-3.5" />
              <span>_about_me</span>
            </ShellLink>

            <a
              href={profile.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="text-fg-muted hover:text-fg inline-flex items-center gap-1 px-2 py-2 text-xs transition-colors"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div className="w-full">
          <InteractiveTerminal profile={profile} />
        </div>
      </div>

      <div className="mt-10 flex items-center justify-between border-t border-border/50 pt-4 text-xs text-fg-subtle">
        <button
          type="button"
          onClick={scrollToContent}
          className="hover:text-fg inline-flex cursor-pointer items-center gap-2 transition-colors"
        >
          <ArrowDown className="text-accent h-3.5 w-3.5" />
          <span>scroll to expand</span>
        </button>
        <span className="hidden sm:inline">
          press{" "}
          <kbd className="border-border bg-bg rounded border px-1.5 py-0.5 text-[10px]">
            ⌘K
          </kbd>{" "}
          anywhere
        </span>
      </div>
    </section>
  );
}
