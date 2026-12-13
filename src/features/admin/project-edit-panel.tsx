"use client";

import { ChangeEvent, useState } from "react";
import { FileText, Images, Loader2, Save, Upload } from "lucide-react";
import { MediaPickerModal } from "@/components/admin/media-picker-modal";
import type { AdminProjectItem } from "./projects-manager";

const inputClass =
  "border-border bg-surface text-fg placeholder:text-fg-subtle focus:border-blue w-full rounded-md border px-3 py-2 text-xs outline-none transition-colors";

export function ProjectEditPanel({
  item,
  saving,
  uploading,
  onChange,
  onUploadFile,
  onSave,
}: {
  item: AdminProjectItem;
  saving: boolean;
  uploading: boolean;
  onChange: (patch: Partial<AdminProjectItem>) => void;
  onUploadFile: (file: File) => Promise<string | null>;
  onSave: () => void;
}) {
  const [mediaOpen, setMediaOpen] = useState(false);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const url = await onUploadFile(file);
    if (url) onChange({ previewImage: url });
  };

  return (
    <div className="border-border mt-4 space-y-3 border-t pt-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label className="text-fg-subtle space-y-1 text-[11px]">
          <span>Title</span>
          <input
            className={inputClass}
            value={item.title}
            onChange={(e) => onChange({ title: e.target.value })}
          />
        </label>
        <label className="text-fg-subtle space-y-1 text-[11px]">
          <span>Title Prefix (optional line break)</span>
          <input
            className={inputClass}
            value={item.titlePrefix ?? ""}
            onChange={(e) => onChange({ titlePrefix: e.target.value || null })}
          />
        </label>
        <label className="text-fg-subtle space-y-1 text-[11px]">
          <span>Slug</span>
          <input
            className={inputClass}
            value={item.slug}
            onChange={(e) => onChange({ slug: e.target.value })}
          />
        </label>
        <label className="text-fg-subtle space-y-1 text-[11px]">
          <span>Status</span>
          <input
            className={inputClass}
            value={item.status}
            onChange={(e) => onChange({ status: e.target.value })}
          />
        </label>
        <label className="text-fg-subtle space-y-1 text-[11px]">
          <span>Period (used in Resume)</span>
          <input
            className={inputClass}
            value={item.period ?? ""}
            onChange={(e) => onChange({ period: e.target.value || null })}
          />
        </label>
        <label className="text-fg-subtle space-y-1 text-[11px]">
          <span>Primary Language</span>
          <input
            className={inputClass}
            value={item.language ?? ""}
            onChange={(e) => onChange({ language: e.target.value || null })}
          />
        </label>
        <label className="text-fg-subtle space-y-1 text-[11px]">
          <span>Categories (comma separated)</span>
          <input
            className={inputClass}
            value={item.categories.join(", ")}
            onChange={(e) =>
              onChange({
                categories: e.target.value
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
          />
        </label>
        <label className="text-fg-subtle space-y-1 text-[11px] sm:col-span-2">
          <span>Tech Stack (comma separated)</span>
          <input
            className={inputClass}
            value={item.stack.join(", ")}
            onChange={(e) =>
              onChange({
                stack: e.target.value
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
          />
        </label>
        <label className="text-fg-subtle space-y-1 text-[11px]">
          <span>Repo URL</span>
          <input
            className={inputClass}
            value={item.repoUrl ?? ""}
            onChange={(e) => onChange({ repoUrl: e.target.value || null })}
          />
        </label>
        <label className="text-fg-subtle space-y-1 text-[11px]">
          <span>Live URL</span>
          <input
            className={inputClass}
            value={item.liveUrl ?? ""}
            onChange={(e) => onChange({ liveUrl: e.target.value || null })}
          />
        </label>
        <div className="text-fg-subtle space-y-1 text-[11px]">
          <span>Cover Image (URL or upload)</span>
          <div className="flex gap-1.5">
            <input
              className={inputClass}
              value={item.previewImage ?? ""}
              onChange={(e) => onChange({ previewImage: e.target.value || null })}
            />
            <button
              type="button"
              onClick={() => setMediaOpen(true)}
              className="border-border bg-surface text-fg-muted hover:text-fg flex shrink-0 cursor-pointer items-center justify-center rounded-md border px-2.5 text-xs"
              title="Choose from uploaded media"
            >
              <Images className="h-3.5 w-3.5" />
            </button>
            <label
              className="border-border bg-surface text-fg-muted hover:text-fg flex shrink-0 cursor-pointer items-center justify-center rounded-md border px-2.5 text-xs"
              title="Upload cover to Vercel Blob"
            >
              <Upload className="h-3.5 w-3.5" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploading}
                onChange={handleFile}
              />
            </label>
          </div>
          {mediaOpen && (
            <MediaPickerModal
              folder="projects"
              currentUrl={item.previewImage ?? undefined}
              onClose={() => setMediaOpen(false)}
              onSelect={(url) => onChange({ previewImage: url })}
              onDeleted={(url) => {
                if (item.previewImage === url) {
                  onChange({ previewImage: null });
                }
              }}
            />
          )}
        </div>
      </div>

      <label className="text-fg-subtle block space-y-1 text-[11px]">
        <span>Summary</span>
        <textarea
          rows={2}
          className={inputClass}
          value={item.summary}
          onChange={(e) => onChange({ summary: e.target.value })}
        />
      </label>

      <div className="text-fg-subtle space-y-1 text-[11px]">
        <div className="flex items-center justify-between">
          <span>Detailed Writeup / README override (Markdown)</span>
          {item.readmeRaw && (
            <button
              type="button"
              onClick={() => onChange({ content: item.readmeRaw })}
              className="text-blue inline-flex cursor-pointer items-center gap-1 hover:underline"
            >
              <FileText className="h-3 w-3" />
              copy from synced README
            </button>
          )}
        </div>
        <textarea
          rows={5}
          className={inputClass}
          value={item.content ?? ""}
          placeholder="Optional custom markdown; if blank, detail page falls back to synced GitHub README."
          onChange={(e) => onChange({ content: e.target.value || null })}
        />
      </div>

      <label className="text-fg-subtle block space-y-1 text-[11px]">
        <span>Resume Bullets (one per line, used in CV editor)</span>
        <textarea
          rows={3}
          className={inputClass}
          value={item.resumeBullets.join("\n")}
          onChange={(e) =>
            onChange({
              resumeBullets: e.target.value
                .split("\n")
                .map((s) => s.trim())
                .filter(Boolean),
            })
          }
        />
      </label>

      <button
        type="button"
        disabled={saving}
        onClick={onSave}
        className="border-accent/60 bg-accent/15 text-fg hover:bg-accent/25 inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3.5 py-1.5 text-xs disabled:opacity-50"
      >
        {saving ? (
          <Loader2 className="text-accent h-3.5 w-3.5 animate-spin" />
        ) : (
          <Save className="text-accent h-3.5 w-3.5" />
        )}
        <span>{saving ? "saving..." : "save project"}</span>
      </button>
    </div>
  );
}
