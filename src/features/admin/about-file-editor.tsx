"use client";

import { ChevronDown, Loader2, Plus, Save, Trash2 } from "lucide-react";
import type { AboutAnnotation } from "@/db/schema";
import { cn } from "@/lib/utils";
import type { AdminAboutFileItem } from "./about-manager";

export const ABOUT_LANGUAGES = [
  "md",
  "rust",
  "toml",
  "json",
  "ts",
  "bash",
  "c",
  "java",
  "sql",
  "git-log",
  "text",
];

const inputClass =
  "border-border bg-surface text-fg placeholder:text-fg-subtle focus:border-blue w-full rounded-md border px-3 py-2 text-xs outline-none transition-colors";

export function AboutFileEditor({
  item,
  busy,
  onPatch,
  onAddNote,
  onUpdateNote,
  onRemoveNote,
  onSave,
}: {
  item: AdminAboutFileItem;
  busy: boolean;
  onPatch: (patch: Partial<AdminAboutFileItem>) => void;
  onAddNote: () => void;
  onUpdateNote: (index: number, patch: Partial<AboutAnnotation>) => void;
  onRemoveNote: (index: number) => void;
  onSave: () => void;
}) {
  return (
    <div className="border-border mt-4 space-y-4 border-t pt-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label className="text-fg-subtle space-y-1 text-[11px]">
          <span>Title</span>
          <input
            className={inputClass}
            value={item.title}
            onChange={(e) => onPatch({ title: e.target.value })}
          />
        </label>
        <label className="text-fg-subtle space-y-1 text-[11px]">
          <span>Language</span>
          <div className="relative">
            <select
              className={cn(inputClass, "cursor-pointer appearance-none pr-8")}
              value={item.language}
              onChange={(e) => onPatch({ language: e.target.value })}
            >
              {ABOUT_LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
            <ChevronDown className="text-fg-subtle pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2" />
          </div>
        </label>
        <label className="text-fg-subtle space-y-1 text-[11px]">
          <span>Source Mode</span>
          <div className="relative">
            <select
              className={cn(inputClass, "cursor-pointer appearance-none pr-8")}
              value={item.sourceMode}
              onChange={(e) => onPatch({ sourceMode: e.target.value })}
            >
              <option value="custom">custom (manual content)</option>
              <option value="generated">generated (live from DB)</option>
            </select>
            <ChevronDown className="text-fg-subtle pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2" />
          </div>
        </label>
      </div>

      {item.sourceMode === "custom" ? (
        <label className="text-fg-subtle block space-y-1 text-[11px]">
          <span>File Content</span>
          <textarea
            rows={10}
            className={cn(inputClass, "font-mono leading-relaxed")}
            value={item.content}
            onChange={(e) => onPatch({ content: e.target.value })}
          />
        </label>
      ) : (
        <div className="border-border bg-surface text-fg-muted rounded-md border px-3 py-2 text-xs">
          Content is auto-generated live from Profile &amp; Timeline. You can
          still attach live line notes below.
        </div>
      )}

      <div className="space-y-2">
        <div className="text-fg-subtle flex items-center justify-between text-[11px]">
          <span>Inline Live Notes (displayed beside specific lines)</span>
          <button
            type="button"
            onClick={onAddNote}
            className="border-border bg-surface text-fg-muted hover:text-fg inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-0.5"
          >
            <Plus className="h-3 w-3" /> add note
          </button>
        </div>

        {item.notes.map((note, nIdx) => (
          <div
            key={nIdx}
            className="border-border bg-surface/60 grid grid-cols-1 gap-2 rounded-md border p-2.5 sm:grid-cols-[72px_140px_1fr_auto]"
          >
            <input
              type="number"
              min={1}
              className={inputClass}
              value={note.line}
              onChange={(e) =>
                onUpdateNote(nIdx, {
                  line: Math.max(1, Number(e.target.value) || 1),
                })
              }
              placeholder="Line"
            />
            <input
              className={inputClass}
              value={note.label}
              onChange={(e) => onUpdateNote(nIdx, { label: e.target.value })}
              placeholder="Tag label"
            />
            <input
              className={inputClass}
              value={note.body}
              onChange={(e) => onUpdateNote(nIdx, { body: e.target.value })}
              placeholder="Note text shown on click"
            />
            <button
              type="button"
              onClick={() => onRemoveNote(nIdx)}
              className="border-border text-red hover:border-red/60 flex h-8 w-8 cursor-pointer items-center justify-center rounded border"
              aria-label="Remove note"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        disabled={busy}
        onClick={onSave}
        className="border-accent/60 bg-accent/15 text-fg hover:bg-accent/25 inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3.5 py-1.5 text-xs disabled:opacity-50"
      >
        {busy ? (
          <Loader2 className="text-accent h-3.5 w-3.5 animate-spin" />
        ) : (
          <Save className="text-accent h-3.5 w-3.5" />
        )}
        <span>{busy ? "saving..." : "save file"}</span>
      </button>
    </div>
  );
}
