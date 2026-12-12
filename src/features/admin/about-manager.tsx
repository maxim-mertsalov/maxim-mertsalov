"use client";

import { useCallback, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Eye,
  EyeOff,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import {
  AdminStatusToast,
  type ToastState,
} from "@components/admin/status-toast";
import type { AboutAnnotation } from "@/db/schema";
import { cn } from "@/lib/utils";
import { ABOUT_LANGUAGES, AboutFileEditor } from "./about-file-editor";

export type AdminAboutFileItem = {
  id: number;
  slug: string;
  folder: string;
  title: string;
  language: string;
  sourceMode: string;
  content: string;
  notes: AboutAnnotation[];
  sortOrder: number;
  visible: boolean;
};

const FOLDERS = ["root", "work", "personal"];

const inputClass =
  "border-border bg-surface text-fg placeholder:text-fg-subtle focus:border-blue w-full rounded-md border px-3 py-2 text-xs outline-none transition-colors";

export function AboutManager({
  initialFiles,
}: {
  initialFiles: AdminAboutFileItem[];
}) {
  const [files, setFiles] = useState(initialFiles);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [toast, setToast] = useState<ToastState>({ status: "idle" });

  const [draft, setDraft] = useState({
    folder: "personal",
    title: "",
    language: "md",
    content: "",
  });

  const clearToast = useCallback(() => setToast({ status: "idle" }), []);

  const patchLocal = (id: number, patch: Partial<AdminAboutFileItem>) => {
    setFiles((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const saveFile = async (
    item: AdminAboutFileItem,
    closeAfter = false,
    label = `Saving "${item.title}"...`
  ) => {
    setBusyId(item.id);
    setToast({ status: "saving", text: label });
    try {
      const res = await fetch(`/api/admin/about/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: item.slug,
          folder: item.folder,
          title: item.title,
          language: item.language,
          sourceMode: item.sourceMode,
          content: item.content,
          notes: item.notes,
          sortOrder: item.sortOrder,
          visible: item.visible,
        }),
      });
      const payload = (await res.json()) as {
        file?: AdminAboutFileItem;
        error?: string;
      };
      if (!res.ok) {
        setToast({ status: "error", text: payload.error ?? "Save failed" });
        return;
      }
      if (payload.file) patchLocal(item.id, payload.file);
      if (closeAfter) setEditingId(null);
      setToast({ status: "saved", text: `Saved "${item.title}"` });
    } catch {
      setToast({ status: "error", text: "Network error while saving." });
    } finally {
      setBusyId(null);
    }
  };

  const toggleVisible = async (item: AdminAboutFileItem) => {
    const updated = { ...item, visible: !item.visible };
    patchLocal(item.id, { visible: updated.visible });
    await saveFile(
      updated,
      false,
      updated.visible ? `Showing "${item.title}"...` : `Hiding "${item.title}"...`
    );
  };

  const moveOrder = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= files.length) return;

    const next = [...files];
    [next[index], next[target]] = [next[target], next[index]];
    const normalized = next.map((f, idx) => ({ ...f, sortOrder: idx }));
    setFiles(normalized);

    setToast({ status: "saving", text: "Saving file order..." });
    try {
      const results = await Promise.all(
        [normalized[index], normalized[target]].map((f) =>
          fetch(`/api/admin/about/${f.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sortOrder: f.sortOrder }),
          })
        )
      );
      if (results.every((r) => r.ok)) {
        setToast({ status: "saved", text: "File order saved" });
      } else {
        setToast({ status: "error", text: "Failed to save file order" });
      }
    } catch {
      setToast({ status: "error", text: "Network error while reordering." });
    }
  };

  const createFile = async () => {
    const title = draft.title.trim();
    if (!title) {
      setToast({ status: "error", text: "File name is required" });
      return;
    }

    const slug = draft.folder === "root" ? title : `${draft.folder}/${title}`;
    setToast({ status: "saving", text: `Creating "${title}"...` });

    try {
      const res = await fetch("/api/admin/about", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          folder: draft.folder,
          title,
          language: draft.language,
          sourceMode: "custom",
          content: draft.content,
          notes: [],
          sortOrder: files.length,
          visible: true,
        }),
      });
      const payload = (await res.json()) as {
        file?: AdminAboutFileItem;
        error?: string;
      };
      if (!res.ok || !payload.file) {
        setToast({ status: "error", text: payload.error ?? "Failed to create file" });
        return;
      }
      setFiles((prev) => [...prev, payload.file!]);
      setCreating(false);
      setDraft({ folder: "personal", title: "", language: "md", content: "" });
      setToast({ status: "saved", text: `Created "${payload.file.title}"` });
    } catch {
      setToast({ status: "error", text: "Network error while creating." });
    }
  };

  const removeFile = async (item: AdminAboutFileItem) => {
    setBusyId(item.id);
    setConfirmDeleteId(null);
    setToast({ status: "saving", text: `Deleting "${item.title}"...` });
    try {
      const res = await fetch(`/api/admin/about/${item.id}`, { method: "DELETE" });
      if (!res.ok) {
        setToast({ status: "error", text: "Failed to delete file" });
        return;
      }
      setFiles((prev) => prev.filter((f) => f.id !== item.id));
      setToast({ status: "saved", text: `Deleted "${item.title}"` });
    } catch {
      setToast({ status: "error", text: "Network error while deleting." });
    } finally {
      setBusyId(null);
    }
  };

  const addAnnotation = (item: AdminAboutFileItem) => {
    patchLocal(item.id, {
      notes: [...item.notes, { line: 1, label: "note", body: "" }],
    });
  };

  const updateAnnotation = (
    item: AdminAboutFileItem,
    idx: number,
    patch: Partial<AboutAnnotation>
  ) => {
    patchLocal(item.id, {
      notes: item.notes.map((n, i) => (i === idx ? { ...n, ...patch } : n)),
    });
  };

  const removeAnnotation = (item: AdminAboutFileItem, idx: number) => {
    patchLocal(item.id, {
      notes: item.notes.filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-fg text-2xl font-normal">About Files &amp; Live Notes</h1>
          <p className="text-fg-muted mt-1 text-xs">
            Manage files displayed in the /about IDE. Generated files sync live from Profile &amp; Timeline; custom files support any language + inline notes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreating((prev) => !prev)}
          className="border-accent/60 bg-accent/15 text-fg hover:bg-accent/25 inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs transition-colors"
        >
          <Plus className="text-accent h-3.5 w-3.5" />
          <span>{creating ? "cancel" : "new file"}</span>
        </button>
      </div>

      {creating && (
        <div className="border-accent/50 bg-bg space-y-3 rounded-xl border p-5">
          <div className="text-accent text-xs">[new about file]</div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="relative">
              <select
                className={cn(inputClass, "cursor-pointer appearance-none pr-8")}
                value={draft.folder}
                onChange={(e) => setDraft({ ...draft, folder: e.target.value })}
              >
                {FOLDERS.map((f) => (
                  <option key={f} value={f}>
                    folder: {f}
                  </option>
                ))}
              </select>
              <ChevronDown className="text-fg-subtle pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2" />
            </div>

            <input
              className={inputClass}
              placeholder="Filename (e.g. notes.rs, setup.json)"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            />

            <div className="relative">
              <select
                className={cn(inputClass, "cursor-pointer appearance-none pr-8")}
                value={draft.language}
                onChange={(e) => setDraft({ ...draft, language: e.target.value })}
              >
                {ABOUT_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    lang: {lang}
                  </option>
                ))}
              </select>
              <ChevronDown className="text-fg-subtle pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2" />
            </div>
          </div>

          <textarea
            rows={8}
            className={cn(inputClass, "font-mono")}
            placeholder="Code or Markdown content..."
            value={draft.content}
            onChange={(e) => setDraft({ ...draft, content: e.target.value })}
          />

          <button
            type="button"
            onClick={createFile}
            className="border-border bg-surface-raised text-fg hover:border-accent/60 inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs"
          >
            <Save className="h-3.5 w-3.5" />
            <span>create file</span>
          </button>
        </div>
      )}

      <div className="space-y-3">
        {files.map((item, idx) => {
          const isEditing = editingId === item.id;
          const confirmingDelete = confirmDeleteId === item.id;
          return (
            <div
              key={item.id}
              className={cn(
                "rounded-xl border p-4 transition-colors",
                item.visible
                  ? "border-border bg-bg"
                  : "border-border/50 bg-bg/40 opacity-70"
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-fg-subtle">
                      {item.folder === "root" ? "./" : `${item.folder}/`}
                    </span>
                    <span className="text-fg">{item.title}</span>
                    <span className="border-border bg-surface text-blue rounded border px-1.5 py-0.5 text-[10px]">
                      {item.language}
                    </span>
                    <span className="border-border bg-surface text-fg-subtle rounded border px-1.5 py-0.5 text-[10px]">
                      {item.sourceMode}
                    </span>
                    {item.notes.length > 0 && (
                      <span className="text-accent text-[10px]">
                        {item.notes.length} note(s)
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveOrder(idx, -1)}
                    className="border-border text-fg-muted hover:text-fg flex h-7 w-7 cursor-pointer items-center justify-center rounded border disabled:opacity-30"
                    aria-label="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === files.length - 1}
                    onClick={() => moveOrder(idx, 1)}
                    className="border-border text-fg-muted hover:text-fg flex h-7 w-7 cursor-pointer items-center justify-center rounded border disabled:opacity-30"
                    aria-label="Move down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleVisible(item)}
                    className={cn(
                      "border-border flex h-7 w-7 cursor-pointer items-center justify-center rounded border",
                      item.visible ? "text-green" : "text-fg-subtle"
                    )}
                    title={item.visible ? "Visible" : "Hidden"}
                  >
                    {item.visible ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(isEditing ? null : item.id)}
                    className="border-border bg-surface text-fg-muted hover:text-fg cursor-pointer rounded border px-2.5 py-1 text-xs"
                  >
                    {isEditing ? "close" : "edit"}
                  </button>

                  {confirmingDelete ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => removeFile(item)}
                        className="border-red/60 bg-red/15 text-red cursor-pointer rounded border px-2 py-1 text-xs"
                      >
                        confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="border-border text-fg-muted cursor-pointer rounded border px-2 py-1 text-xs"
                      >
                        cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="border-border text-red hover:border-red/60 flex h-7 w-7 cursor-pointer items-center justify-center rounded border"
                      aria-label="Delete file"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {isEditing && (
                <AboutFileEditor
                  item={item}
                  busy={busyId === item.id}
                  onPatch={(patch) => patchLocal(item.id, patch)}
                  onAddNote={() => addAnnotation(item)}
                  onUpdateNote={(nIdx, patch) => updateAnnotation(item, nIdx, patch)}
                  onRemoveNote={(nIdx) => removeAnnotation(item, nIdx)}
                  onSave={() => saveFile(item, true)}
                />
              )}
            </div>
          );
        })}
      </div>

      <AdminStatusToast state={toast} onClear={clearToast} />
    </div>
  );
}
