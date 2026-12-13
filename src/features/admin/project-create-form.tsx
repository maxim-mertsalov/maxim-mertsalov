"use client";

import { ChangeEvent, useState } from "react";
import { Images, Save, Upload } from "lucide-react";
import { MediaPickerModal } from "@/components/admin/media-picker-modal";

export type NewProjectPayload = {
  slug: string;
  title: string;
  status: string;
  period: string | null;
  language: string | null;
  categories: string[];
  stack: string[];
  summary: string;
  repoUrl: string | null;
  liveUrl: string | null;
  previewImage: string | null;
};

const inputClass =
  "border-border bg-surface text-fg placeholder:text-fg-subtle focus:border-blue w-full rounded-md border px-3 py-2 text-xs outline-none transition-colors";

export function ProjectCreateForm({
  uploading,
  onUploadFile,
  onCreate,
}: {
  uploading: boolean;
  onUploadFile: (file: File) => Promise<string | null>;
  onCreate: (payload: NewProjectPayload) => Promise<boolean>;
}) {
  const [mediaOpen, setMediaOpen] = useState(false);
  const [draft, setDraft] = useState({
    title: "",
    slug: "",
    status: "active",
    period: "",
    language: "Rust",
    categoriesText: "systems",
    stackText: "",
    summary: "",
    repoUrl: "",
    liveUrl: "",
    previewImage: "",
  });

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const url = await onUploadFile(file);
    if (url) {
      setDraft((prev) => ({ ...prev, previewImage: url }));
    }
  };

  const submit = async () => {
    const slug =
      draft.slug.trim() ||
      draft.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    const ok = await onCreate({
      slug,
      title: draft.title.trim(),
      status: draft.status.trim() || "completed",
      period: draft.period.trim() || null,
      language: draft.language.trim() || null,
      categories: draft.categoriesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      stack: draft.stackText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      summary: draft.summary.trim(),
      repoUrl: draft.repoUrl.trim() || null,
      liveUrl: draft.liveUrl.trim() || null,
      previewImage: draft.previewImage.trim() || null,
    });

    if (ok) {
      setDraft({
        title: "",
        slug: "",
        status: "active",
        period: "",
        language: "Rust",
        categoriesText: "systems",
        stackText: "",
        summary: "",
        repoUrl: "",
        liveUrl: "",
        previewImage: "",
      });
    }
  };

  return (
    <div className="border-accent/50 bg-bg space-y-3 rounded-xl border p-5">
      <div className="text-accent text-xs">[new project]</div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <input
          className={inputClass}
          placeholder="Title *"
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
        />
        <input
          className={inputClass}
          placeholder="slug (auto if empty)"
          value={draft.slug}
          onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
        />
        <input
          className={inputClass}
          placeholder="Status (active / bare-metal / completed)"
          value={draft.status}
          onChange={(e) => setDraft({ ...draft, status: e.target.value })}
        />
        <input
          className={inputClass}
          placeholder="Language (Rust, TypeScript...)"
          value={draft.language}
          onChange={(e) => setDraft({ ...draft, language: e.target.value })}
        />
        <input
          className={inputClass}
          placeholder="Categories (systems, embedded)"
          value={draft.categoriesText}
          onChange={(e) => setDraft({ ...draft, categoriesText: e.target.value })}
        />
        <input
          className={inputClass}
          placeholder="Stack (Rust, Tokio, Redis)"
          value={draft.stackText}
          onChange={(e) => setDraft({ ...draft, stackText: e.target.value })}
        />
        <input
          className={inputClass}
          placeholder="Repo URL"
          value={draft.repoUrl}
          onChange={(e) => setDraft({ ...draft, repoUrl: e.target.value })}
        />
        <input
          className={inputClass}
          placeholder="Live URL"
          value={draft.liveUrl}
          onChange={(e) => setDraft({ ...draft, liveUrl: e.target.value })}
        />
        <div className="flex gap-1.5">
          <input
            className={inputClass}
            placeholder="Cover URL or /projects/..."
            value={draft.previewImage}
            onChange={(e) => setDraft({ ...draft, previewImage: e.target.value })}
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
          {mediaOpen && (
            <MediaPickerModal
              folder="projects"
              currentUrl={draft.previewImage || undefined}
              onClose={() => setMediaOpen(false)}
              onSelect={(url) =>
                setDraft((prev) => ({ ...prev, previewImage: url }))
              }
              onDeleted={(url) => {
                if (draft.previewImage === url) {
                  setDraft((prev) => ({ ...prev, previewImage: "" }));
                }
              }}
            />
          )}
        </div>
      </div>

      <input
        className={inputClass}
        placeholder="Short summary *"
        value={draft.summary}
        onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
      />

      <button
        type="button"
        onClick={submit}
        className="border-border bg-surface-raised text-fg hover:border-accent/60 inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs"
      >
        <Save className="h-3.5 w-3.5" />
        <span>create project</span>
      </button>
    </div>
  );
}
