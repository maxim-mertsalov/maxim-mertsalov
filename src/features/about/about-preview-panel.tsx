"use client";

import Link from "next/link";
import { ArrowUpRight, GitCommitHorizontal, MapPin, Radio } from "lucide-react";
import type { PublicProfile } from "@/lib/content";
import type { TimelineEntry } from "@/features/home/data";
import type { PreparedAboutFile } from "./about-workspace";
import { CodeOutlinePreview } from "./previews/code-outline";
import { JsonInspector } from "./previews/json-inspector";
import { MarkdownPreview } from "./previews/markdown-preview";
import { TomlPreview } from "./previews/toml-preview";

export function AboutPreviewPanel({
  file,
  profile,
  timeline,
}: {
  file: PreparedAboutFile;
  profile: PublicProfile;
  timeline: TimelineEntry[];
}) {
  if (file.slug === "work/profile.rs") {
    return (
      <div className="space-y-5 text-xs">
        <div className="border-border bg-bg rounded-xl border p-4">
          <div className="text-fg-subtle text-[11px]">rendered :: Engineer</div>
          <h2 className="text-fg mt-2 text-lg font-normal">{profile.name}</h2>
          <p className="text-blue mt-0.5 text-xs">{profile.role}</p>

          <div className="text-fg-muted mt-3 space-y-1.5">
            <div className="flex items-center gap-2">
              <Radio className="text-green h-3.5 w-3.5 shrink-0" />
              <span>{profile.currentWork}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="text-accent h-3.5 w-3.5 shrink-0" />
              <span>{profile.location}</span>
            </div>
          </div>

          <p className="border-border/70 text-fg-muted mt-4 border-t pt-3 leading-relaxed">
            {profile.summary}
          </p>
        </div>

        <div className="border-border bg-bg rounded-xl border p-4">
          <div className="text-accent text-[11px]">[languages]</div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {profile.languages.map((lang) => (
              <div
                key={lang.name}
                className="border-border bg-surface rounded-md border px-3 py-2"
              >
                <div className="text-fg">{lang.name}</div>
                <div className="text-fg-subtle text-[11px]">{lang.level}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/projects"
            className="border-border bg-bg text-fg hover:border-accent/60 inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs transition-colors"
          >
            <span>_projects</span>
            <ArrowUpRight className="h-3 w-3" />
          </Link>
          <Link
            href="/resume"
            className="border-border bg-bg text-fg-muted hover:border-accent/60 hover:text-fg inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs transition-colors"
          >
            <span>_resume</span>
            <ArrowUpRight className="h-3 w-3" />
          </Link>
          <Link
            href="/contact"
            className="border-border bg-bg text-fg-muted hover:text-fg inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs transition-colors"
          >
            <span>_contact_me</span>
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    );
  }

  if (file.slug === "work/stack.toml") {
    return (
      <div className="space-y-4 text-xs">
        <div className="text-fg-subtle text-[11px]">
          click any skill to filter _projects
        </div>
        {profile.skillGroups.map((group) => (
          <div
            key={group.section}
            className="border-border bg-bg rounded-xl border p-4"
          >
            <div className="text-accent text-[11px]">[{group.section}]</div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {group.items.map((item) => (
                <Link
                  key={item.name}
                  href={`/projects?q=${encodeURIComponent(item.name.split(" ")[0])}`}
                  className="border-border bg-surface text-fg hover:border-blue rounded border px-2.5 py-1 text-[11px] transition-colors"
                  title={item.note}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (file.slug === "work/timeline.log") {
    return (
      <div className="space-y-3 text-xs">
        <div className="text-fg-subtle text-[11px]">
          {timeline.length} commits on career branch
        </div>
        {timeline.map((item) => (
          <div
            key={item.id}
            className="border-border bg-bg rounded-lg border p-3.5"
          >
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="text-accent inline-flex items-center gap-1">
                <GitCommitHorizontal className="h-3.5 w-3.5" />
                {item.hash}
              </span>
              <span className="text-fg-subtle">{item.period}</span>
            </div>
            <div className="text-fg mt-1.5 text-xs">{item.title}</div>
            <div className="text-blue text-[11px]">{item.org}</div>
            <p className="text-fg-muted mt-1.5 leading-relaxed">{item.summary}</p>
          </div>
        ))}
      </div>
    );
  }

  if (file.language === "md" || file.language === "markdown") {
    return <MarkdownPreview content={file.rawContent} />;
  }

  if (file.language === "json") {
    return <JsonInspector content={file.rawContent} />;
  }

  if (file.language === "toml") {
    return <TomlPreview content={file.rawContent} />;
  }

  return (
    <CodeOutlinePreview
      content={file.rawContent}
      language={file.language}
      notes={file.notes}
    />
  );
}
