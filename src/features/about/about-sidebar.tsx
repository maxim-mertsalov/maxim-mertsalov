"use client";

import { useMemo, useState } from "react";
import {
  ChevronRight,
  FileCode2,
  FileJson,
  FileText,
  Folder,
  FolderOpen,
  Info,
  Search,
  Terminal,
  X,
} from "lucide-react";
import type { PublicProfile } from "@/lib/content";
import { cn } from "@/lib/utils";
import type { PreparedAboutFile } from "./about-workspace";

export type ActivityTab = "explorer" | "search" | "info";

function FileIcon({ language }: { language: string }) {
  if (language === "json") return <FileJson className="text-yellow h-3.5 w-3.5 shrink-0" />;
  if (language === "rust" || language === "toml" || language === "ts" || language === "c") {
    return <FileCode2 className="text-accent h-3.5 w-3.5 shrink-0" />;
  }
  if (language === "git-log") {
    return <Terminal className="text-green h-3.5 w-3.5 shrink-0" />;
  }
  return <FileText className="text-blue h-3.5 w-3.5 shrink-0" />;
}

export function AboutSidebar({
  files,
  profile,
  activeSlug,
  onSelectFile,
}: {
  files: PreparedAboutFile[];
  profile: PublicProfile;
  activeSlug: string;
  onSelectFile: (slug: string) => void;
}) {
  const [activity, setActivity] = useState<ActivityTab>("explorer");
  const [collapsed, setCollapsed] = useState(false);
  const [openFolders, setOpenFolders] = useState<string[]>(["work", "personal"]);
  const [searchQuery, setSearchQuery] = useState("");

  const folders = useMemo(() => {
    const map = new Map<string, PreparedAboutFile[]>();
    const rootFiles: PreparedAboutFile[] = [];

    for (const file of files) {
      if (file.folder === "root") {
        rootFiles.push(file);
      } else {
        const list = map.get(file.folder) ?? [];
        list.push(file);
        map.set(file.folder, list);
      }
    }

    return {
      folders: Array.from(map.entries()),
      rootFiles,
    };
  }, [files]);

  const searchHits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { slug: string; title: string; line: number; preview: string }[] = [];

    for (const file of files) {
      const lines = file.rawContent.split("\n");
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].toLowerCase().includes(q)) {
          results.push({
            slug: file.slug,
            title: file.title,
            line: i + 1,
            preview: lines[i].trim(),
          });
          if (results.length >= 25) return results;
        }
      }
    }
    return results;
  }, [files, searchQuery]);

  const toggleActivity = (tab: ActivityTab) => {
    if (activity === tab) {
      setCollapsed((prev) => !prev);
    } else {
      setActivity(tab);
      setCollapsed(false);
    }
  };

  const toggleFolder = (folder: string) => {
    setOpenFolders((prev) =>
      prev.includes(folder) ? prev.filter((f) => f !== folder) : [...prev, folder]
    );
  };

  return (
    <div className="hidden h-full shrink-0 md:flex">
      {/* Activity Bar */}
      <div className="border-border bg-bg flex w-12 flex-col items-center gap-2 border-r py-3">
        {(
          [
            ["explorer", "Explorer", <FileCode2 key="e" className="h-4 w-4" />],
            ["search", "Search across files", <Search key="s" className="h-4 w-4" />],
            ["info", "Quick profile", <Info key="i" className="h-4 w-4" />],
          ] as const
        ).map(([tab, title, icon]) => {
          const active = activity === tab && !collapsed;
          return (
            <button
              key={tab}
              type="button"
              title={title}
              aria-label={title}
              onClick={() => toggleActivity(tab)}
              className={cn(
                "relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-md transition-colors",
                active
                  ? "bg-hover text-fg"
                  : "text-fg-subtle hover:bg-hover/60 hover:text-fg-muted"
              )}
            >
              {active && (
                <span className="bg-accent absolute inset-y-1.5 -left-1.5 w-0.5 rounded-full" />
              )}
              {icon}
            </button>
          );
        })}
      </div>

      {/* Collapsible Side Panel */}
      {!collapsed && (
        <aside className="border-border bg-bg/70 flex w-60 flex-col overflow-hidden border-r text-xs">
          <div className="border-border text-fg-subtle flex h-10 shrink-0 items-center justify-between border-b px-3 text-[11px] uppercase tracking-wider">
            <span>{activity}</span>
            <span className="text-[10px] lowercase">{files.length} files</span>
          </div>

          {activity === "explorer" && (
            <div className="flex-1 space-y-1 overflow-y-auto p-2">
              {folders.folders.map(([folderName, items]) => {
                const isOpen = openFolders.includes(folderName);
                return (
                  <div key={folderName}>
                    <button
                      type="button"
                      onClick={() => toggleFolder(folderName)}
                      className="text-fg-muted hover:bg-hover hover:text-fg flex w-full cursor-pointer items-center gap-1.5 rounded px-1.5 py-1.5 text-left transition-colors"
                    >
                      <ChevronRight
                        className={cn(
                          "text-fg-subtle h-3.5 w-3.5 shrink-0 transition-transform",
                          isOpen && "rotate-90"
                        )}
                      />
                      {isOpen ? (
                        <FolderOpen className="text-blue h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <Folder className="text-blue h-3.5 w-3.5 shrink-0" />
                      )}
                      <span className="truncate">{folderName}</span>
                    </button>

                    {isOpen && (
                      <div className="border-border/80 mt-0.5 ml-3 space-y-0.5 border-l pl-2">
                        {items.map((file) => {
                          const active = file.slug === activeSlug;
                          return (
                            <button
                              key={file.slug}
                              type="button"
                              onClick={() => onSelectFile(file.slug)}
                              className={cn(
                                "flex w-full cursor-pointer items-center gap-2 rounded px-2 py-1 text-left transition-colors",
                                active
                                  ? "bg-hover text-fg"
                                  : "text-fg-muted hover:bg-hover/60 hover:text-fg"
                              )}
                            >
                              <FileIcon language={file.language} />
                              <span className="truncate">{file.title}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              {folders.rootFiles.length > 0 && (
                <div className="border-border/60 mt-2 space-y-0.5 border-t pt-2">
                  {folders.rootFiles.map((file) => {
                    const active = file.slug === activeSlug;
                    return (
                      <button
                        key={file.slug}
                        type="button"
                        onClick={() => onSelectFile(file.slug)}
                        className={cn(
                          "flex w-full cursor-pointer items-center gap-2 rounded px-2 py-1 text-left transition-colors",
                          active
                            ? "bg-hover text-fg"
                            : "text-fg-muted hover:bg-hover/60 hover:text-fg"
                        )}
                      >
                        <FileIcon language={file.language} />
                        <span className="truncate">{file.title}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activity === "search" && (
            <div className="flex flex-1 flex-col overflow-hidden p-2.5">
              <div className="border-border bg-surface focus-within:border-blue flex items-center gap-1.5 rounded-md border px-2 py-1.5">
                <Search className="text-fg-subtle h-3.5 w-3.5 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="grep about files..."
                  className="text-fg placeholder:text-fg-subtle w-full bg-transparent text-xs outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="text-fg-subtle hover:text-fg cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              <div className="mt-3 flex-1 space-y-1 overflow-y-auto">
                {!searchQuery.trim() ? (
                  <p className="text-fg-subtle px-1 text-[11px]">
                    Type to search across all code &amp; note files.
                  </p>
                ) : searchHits.length === 0 ? (
                  <p className="text-fg-subtle px-1 text-[11px]">No matches found.</p>
                ) : (
                  searchHits.map((hit, idx) => (
                    <button
                      key={`${hit.slug}-${hit.line}-${idx}`}
                      type="button"
                      onClick={() => onSelectFile(hit.slug)}
                      className="hover:bg-hover w-full cursor-pointer rounded-md p-2 text-left transition-colors"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-fg truncate">{hit.title}</span>
                        <span className="text-fg-subtle shrink-0">:{hit.line}</span>
                      </div>
                      <div className="text-fg-muted mt-0.5 truncate text-[11px]">
                        {hit.preview}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}

          {activity === "info" && (
            <div className="flex-1 space-y-4 overflow-y-auto p-3 text-xs">
              <div>
                <div className="text-fg">{profile.name}</div>
                <div className="text-blue mt-0.5 text-[11px]">{profile.role}</div>
              </div>
              <div className="border-border/70 space-y-1.5 border-t pt-3 text-[11px] text-fg-muted">
                <div>{profile.currentWork}</div>
                <div>{profile.currentStudy}</div>
                <div className="text-fg-subtle">{profile.location}</div>
              </div>
              <div className="border-border/70 space-y-1.5 border-t pt-3">
                <div className="text-fg-subtle text-[10px] uppercase">Languages</div>
                {profile.languages.map((lang) => (
                  <div
                    key={lang.name}
                    className="flex items-center justify-between text-[11px]"
                  >
                    <span className="text-fg">{lang.name}</span>
                    <span className="text-fg-subtle">{lang.level}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      )}
    </div>
  );
}
