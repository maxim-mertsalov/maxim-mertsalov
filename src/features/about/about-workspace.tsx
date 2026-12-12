"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Columns2,
  Copy,
  Eye,
  FileCode2,
  MessageSquare,
  WrapText,
  X,
} from "lucide-react";
import type { AboutAnnotation } from "@/db/schema";
import type { PublicProfile } from "@/lib/content";
import type { TimelineEntry } from "@/features/home/data";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";
import type { HighlightedLine } from "./highlight";
import { AboutPreviewPanel } from "./about-preview-panel";
import { AboutSidebar } from "./about-sidebar";

export type PreparedAboutFile = {
  slug: string;
  folder: string;
  title: string;
  language: string;
  sourceMode: string;
  rawContent: string;
  highlightedLines: HighlightedLine[];
  notes: AboutAnnotation[];
};

type DesktopViewMode = "code" | "split" | "preview";
type MobileViewMode = "preview" | "code";

export function AboutWorkspace({
  files,
  profile,
  timeline,
}: {
  files: PreparedAboutFile[];
  profile: PublicProfile;
  timeline: TimelineEntry[];
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const initialSlug = useMemo(() => {
    const param = searchParams.get("file");
    if (param && files.some((f) => f.slug === param)) return param;
    const defaultProfile = files.find((f) => f.slug === "work/profile.rs");
    return defaultProfile?.slug ?? files[0]?.slug ?? "";
  }, [files, searchParams]);

  const [activeSlug, setActiveSlug] = useState(initialSlug);
  const [openTabs, setOpenTabs] = useState<string[]>([initialSlug]);
  const [desktopMode, setDesktopMode] = useState<DesktopViewMode>("split");
  const [mobileMode, setMobileMode] = useState<MobileViewMode>("preview");
  const [wordWrap, setWordWrap] = useState(true);
  const [openNoteLine, setOpenNoteLine] = useState<number | null>(null);
  const [copiedFile, setCopiedFile] = useState(false);

  const activeFile =
    files.find((f) => f.slug === activeSlug) ?? files[0] ?? null;

  useEffect(() => {
    if (!activeSlug) return;
    const params = new URLSearchParams({ file: activeSlug });
    window.history.replaceState(null, "", `${pathname}?${params.toString()}`);
  }, [pathname, activeSlug]);

  const selectFile = (slug: string) => {
    setActiveSlug(slug);
    setOpenNoteLine(null);
    setOpenTabs((prev) => (prev.includes(slug) ? prev : [...prev, slug]));
  };

  const closeTab = (slug: string) => {
    setOpenTabs((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((item) => item !== slug);
      if (activeSlug === slug) {
        setActiveSlug(next[next.length - 1]);
      }
      return next;
    });
  };

  const copyFile = () => {
    if (!activeFile) return;
    navigator.clipboard?.writeText(activeFile.rawContent);
    setCopiedFile(true);
    window.setTimeout(() => setCopiedFile(false), 1400);
  };

  if (!activeFile) {
    return (
      <div className="text-fg-subtle flex h-full items-center justify-center p-8 text-xs">
        No files available.
      </div>
    );
  }

  const notesByLine = new Map<number, AboutAnnotation>();
  for (const note of activeFile.notes) {
    notesByLine.set(note.line, note);
  }

  const breadcrumbSegments = [
    siteConfig.handle,
    ...(activeFile.folder === "root" ? [] : [activeFile.folder]),
    activeFile.title,
  ];

  const showCodeClass = cn(
    mobileMode === "code" ? "block" : "hidden",
    desktopMode === "preview" ? "lg:hidden" : "lg:block"
  );

  const showPreviewClass = cn(
    mobileMode === "preview" ? "block" : "hidden",
    desktopMode === "code"
      ? "lg:hidden"
      : desktopMode === "split"
        ? "lg:block lg:w-[360px] xl:w-[400px] lg:shrink-0"
        : "lg:block lg:flex-1"
  );

  return (
    <div className="flex h-full flex-col md:flex-row md:overflow-hidden">
      {/* Desktop Activity Bar + Sidebar */}
      <AboutSidebar
        files={files}
        profile={profile}
        activeSlug={activeFile.slug}
        onSelectFile={selectFile}
      />

      {/* Mobile & Tablet (< lg) file picker + Preview/Code switch */}
      <div className="border-border bg-bg flex items-center justify-between gap-2 border-b px-4 py-2.5 lg:hidden">
        <div className="relative flex-1 md:hidden">
          <select
            value={activeFile.slug}
            onChange={(e) => selectFile(e.target.value)}
            aria-label="Select file"
            className="border-border bg-surface text-fg focus:border-blue w-full cursor-pointer appearance-none rounded-md border py-1.5 pr-8 pl-2.5 text-xs outline-none"
          >
            {files.map((file) => (
              <option key={file.slug} value={file.slug}>
                {file.folder === "root"
                  ? `./${file.title}`
                  : `${file.folder}/${file.title}`}
              </option>
            ))}
          </select>
          <ChevronDown className="text-fg-subtle pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2" />
        </div>

        <span className="text-fg-muted hidden truncate text-xs md:block">
          ./{activeFile.slug}
        </span>

        <div className="border-border bg-surface inline-flex shrink-0 rounded-md border p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMobileMode("preview")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1 rounded px-2.5 py-1 transition-colors",
              mobileMode === "preview"
                ? "bg-hover text-fg"
                : "text-fg-subtle hover:text-fg"
            )}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>preview</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileMode("code")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1 rounded px-2.5 py-1 transition-colors",
              mobileMode === "code"
                ? "bg-hover text-fg"
                : "text-fg-subtle hover:text-fg"
            )}
          >
            <FileCode2 className="h-3.5 w-3.5" />
            <span>code</span>
          </button>
        </div>
      </div>

      {/* Editor + Companion Pane */}
      <div className="flex min-w-0 flex-1 flex-col md:overflow-hidden">
        {/* Desktop Tabs + Toolbar (lg+) */}
        <div className="border-border bg-surface hidden h-10 shrink-0 items-center justify-between border-b lg:flex">
          <div className="flex h-full items-center overflow-x-auto">
            {openTabs.map((slug) => {
              const file = files.find((f) => f.slug === slug);
              if (!file) return null;
              const isActive = slug === activeFile.slug;
              return (
                <div
                  key={slug}
                  className={cn(
                    "border-border flex h-full shrink-0 items-center gap-2 border-r px-3 text-xs transition-colors",
                    isActive
                      ? "bg-surface text-fg border-b-2 border-b-accent"
                      : "bg-bg/60 text-fg-muted hover:text-fg"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => selectFile(slug)}
                    className="cursor-pointer"
                  >
                    {file.title}
                  </button>
                  {openTabs.length > 1 && (
                    <button
                      type="button"
                      onClick={() => closeTab(slug)}
                      className="text-fg-subtle hover:text-fg cursor-pointer"
                      aria-label={`Close ${file.title}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-1 px-3 text-[11px]">
            <button
              type="button"
              onClick={() => setWordWrap((prev) => !prev)}
              className={cn(
                "cursor-pointer rounded p-1.5 transition-colors",
                wordWrap ? "bg-hover text-fg" : "text-fg-subtle hover:text-fg"
              )}
              title="Toggle word wrap"
            >
              <WrapText className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={copyFile}
              className="text-fg-subtle hover:text-fg cursor-pointer rounded p-1.5 transition-colors"
              title="Copy file content"
            >
              {copiedFile ? (
                <Check className="text-green h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>

            <div className="border-border mx-1 h-4 border-l" />

            {(
              [
                ["code", "Code", <FileCode2 key="c" className="h-3.5 w-3.5" />],
                ["split", "Split", <Columns2 key="s" className="h-3.5 w-3.5" />],
                ["preview", "Preview", <Eye key="p" className="h-3.5 w-3.5" />],
              ] as const
            ).map(([mode, label, icon]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setDesktopMode(mode)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 transition-colors",
                  desktopMode === mode
                    ? "bg-hover text-fg"
                    : "text-fg-subtle hover:text-fg"
                )}
                title={label}
              >
                {icon}
                <span className="hidden xl:inline">{label.toLowerCase()}</span>
              </button>
            ))}
          </div>
        </div>

        {/* VS Code-style slim Breadcrumbs bar */}
        <div className="border-border/60 bg-bg/40 text-fg-subtle flex h-8 shrink-0 items-center justify-between gap-3 border-b px-4 text-[11px]">
          <div className="flex min-w-0 items-center gap-1 overflow-hidden">
            {breadcrumbSegments.map((segment, idx) => (
              <span
                key={`${segment}-${idx}`}
                className="flex min-w-0 items-center gap-1"
              >
                {idx > 0 && (
                  <ChevronRight className="text-fg-subtle/60 h-3 w-3 shrink-0" />
                )}
                <span
                  className={cn(
                    "truncate",
                    idx === breadcrumbSegments.length - 1
                      ? "text-fg-muted"
                      : "text-fg-subtle"
                  )}
                >
                  {segment}
                </span>
              </span>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-2.5 text-[10px]">
            <span className="text-fg-subtle">{activeFile.language}</span>
            <span className="text-border">·</span>
            <span className="text-fg-subtle">
              {activeFile.highlightedLines.length} lines
            </span>
            {activeFile.sourceMode === "generated" && (
              <span className="border-green/30 bg-green/10 text-green rounded border px-1.5 py-0.5 leading-none">
                live
              </span>
            )}
          </div>
        </div>

        {/* Split Content Area */}
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row lg:overflow-hidden">
          {/* Code View */}
          <div
            className={cn(
              showCodeClass,
              "min-w-0 flex-1 overflow-auto p-4 font-mono text-xs leading-6 sm:p-5",
              desktopMode === "split" && "lg:border-border lg:border-r"
            )}
          >
            <div className="space-y-0.5">
              {activeFile.highlightedLines.map((tokens, idx) => {
                const lineNo = idx + 1;
                const note = notesByLine.get(lineNo);
                const noteOpen = openNoteLine === lineNo;

                return (
                  <div key={lineNo}>
                    <div
                      className={cn(
                        "group flex items-start gap-4 rounded px-1 hover:bg-hover/40",
                        note && "bg-accent/5"
                      )}
                    >
                      <span className="text-fg-subtle/70 w-7 shrink-0 text-right select-none">
                        {lineNo}
                      </span>

                      <div
                        className={cn(
                          "min-w-0 flex-1",
                          wordWrap
                            ? "whitespace-pre-wrap break-words"
                            : "whitespace-pre"
                        )}
                      >
                        {tokens.map((tok, tIdx) => (
                          <span
                            key={tIdx}
                            style={tok.color ? { color: tok.color } : undefined}
                          >
                            {tok.content}
                          </span>
                        ))}

                        {note && (
                          <button
                            type="button"
                            onClick={() =>
                              setOpenNoteLine(noteOpen ? null : lineNo)
                            }
                            className="border-accent/40 bg-accent/10 text-accent hover:bg-accent/20 ml-3 inline-flex cursor-pointer items-center gap-1 rounded border px-1.5 py-0.5 align-middle text-[10px] leading-none"
                          >
                            <MessageSquare className="h-2.5 w-2.5" />
                            <span>{note.label}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {note && noteOpen && (
                      <div className="border-accent/40 bg-bg text-fg-muted mt-1 mb-2 ml-11 rounded-lg border p-3 text-xs">
                        <div className="text-accent text-[11px]">
                          {"// "}note · {note.label}
                        </div>
                        <p className="mt-1 leading-relaxed">{note.body}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Rendered Preview Panel */}
          <div className={cn(showPreviewClass, "overflow-y-auto p-5")}>
            <AboutPreviewPanel
              file={activeFile}
              profile={profile}
              timeline={timeline}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
