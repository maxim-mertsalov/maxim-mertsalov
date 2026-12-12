"use client";

import { useState } from "react";
import {
  Copy,
  FileJson,
  FileText,
  Globe,
  Plus,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { INPUT_CLS } from "./editor-primitives";
import type { AdminResumeRecord } from "./resume-workspace";

export function ResumeVersionsIoPanel({
  resumes,
  activeId,
  dbOffline,
  busy,
  onSelect,
  onCreateVersion,
  onUpdateMeta,
  onDeleteVersion,
  onExportJson,
  onExportMarkdown,
  onImportJson,
  onRestoreBackup,
}: {
  resumes: AdminResumeRecord[];
  activeId: number;
  dbOffline: boolean;
  busy: string | null;
  onSelect: (record: AdminResumeRecord) => void;
  onCreateVersion: (name: string, slug: string, cloneCurrent: boolean) => Promise<boolean>;
  onUpdateMeta: (id: number, patch: { isPrimary?: boolean; isPublic?: boolean }) => void;
  onDeleteVersion: (id: number) => void;
  onExportJson: () => void;
  onExportMarkdown: () => void;
  onImportJson: (file: File) => void;
  onRestoreBackup: () => void;
}) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");

  const handleCreate = async (cloneCurrent: boolean) => {
    const ok = await onCreateVersion(newName, newSlug, cloneCurrent);
    if (ok) {
      setNewName("");
      setNewSlug("");
    }
  };

  return (
    <div className="space-y-4 text-xs">
      {!dbOffline && (
        <div className="border-border bg-bg/60 space-y-3 rounded-xl border p-4">
          <div className="text-fg">Resume Versions</div>
          <div className="space-y-2">
            {resumes.map((item) => (
              <div
                key={item.id}
                className={cn(
                  "border-border bg-surface/70 flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3",
                  item.id === activeId && "border-accent/60"
                )}
              >
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDeleteId(null);
                    onSelect(item);
                  }}
                  className="min-w-0 flex-1 cursor-pointer text-left"
                >
                  <div className="text-fg flex items-center gap-1.5">
                    <span className="truncate">{item.name}</span>
                    {item.isPrimary && (
                      <span className="bg-accent/15 text-accent rounded px-1.5 py-0.5 text-[10px]">
                        primary
                      </span>
                    )}
                  </div>
                  <div className="text-fg-subtle text-[10px]">
                    /resume/{item.slug}
                  </div>
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateMeta(item.id, { isPublic: !item.isPublic })
                    }
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-1 text-[10px]",
                      item.isPublic
                        ? "border-green/50 bg-green/10 text-green"
                        : "border-border text-fg-subtle"
                    )}
                    title="Toggle public URL"
                  >
                    <Globe className="h-3 w-3" />
                    {item.isPublic ? "public" : "private"}
                  </button>

                  {!item.isPrimary && (
                    <button
                      type="button"
                      onClick={() => onUpdateMeta(item.id, { isPrimary: true })}
                      className="border-border text-fg-muted hover:text-fg inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-1 text-[10px]"
                      title="Set as /resume & /resume.pdf"
                    >
                      <Star className="h-3 w-3" />
                      set primary
                    </button>
                  )}

                  {resumes.length > 1 &&
                    (confirmDeleteId === item.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            onDeleteVersion(item.id);
                          }}
                          className="bg-red/20 text-red cursor-pointer rounded px-2 py-1 text-[10px]"
                        >
                          confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-fg-subtle cursor-pointer px-1 text-[10px]"
                        >
                          cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="text-fg-subtle hover:text-red cursor-pointer p-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ))}
                </div>
              </div>
            ))}
          </div>

          <div className="border-border/70 space-y-2 border-t pt-3">
            <div className="text-fg-subtle text-[11px]">Create new version</div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                placeholder="Name (e.g. Rust Backend)"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className={INPUT_CLS}
              />
              <input
                placeholder="Slug (e.g. rust-backend)"
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleCreate(true)}
                disabled={Boolean(busy)}
                className="border-border bg-surface text-fg hover:border-blue inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-[11px]"
              >
                <Copy className="h-3.5 w-3.5" />
                Duplicate current
              </button>
              <button
                type="button"
                onClick={() => void handleCreate(false)}
                disabled={Boolean(busy)}
                className="border-border bg-surface text-fg-muted hover:text-fg inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-[11px]"
              >
                <Plus className="h-3.5 w-3.5" />
                Blank from defaults
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="border-border bg-bg/60 space-y-3 rounded-xl border p-4">
        <div className="text-fg">
          Import &amp; Export (Backup / Obsidian / RxResume)
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onExportJson}
            className="border-border bg-surface text-fg hover:border-blue inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-[11px]"
          >
            <FileJson className="text-accent h-3.5 w-3.5" />
            Export JSON
          </button>

          <button
            type="button"
            onClick={onExportMarkdown}
            className="border-border bg-surface text-fg hover:border-blue inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-[11px]"
          >
            <FileText className="text-blue h-3.5 w-3.5" />
            Export Obsidian MD
          </button>

          <label className="border-border bg-surface text-fg-muted hover:text-fg inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-[11px]">
            <Upload className="h-3.5 w-3.5" />
            Import JSON / RxResume
            <input
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImportJson(file);
                e.target.value = "";
              }}
            />
          </label>

          <button
            type="button"
            onClick={onRestoreBackup}
            className="border-border bg-surface text-fg-muted hover:text-fg inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-[11px]"
          >
            Restore local backup
          </button>
        </div>
      </div>
    </div>
  );
}
