"use client";

import { useCallback, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Eye,
  EyeOff,
  Loader2,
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

const LANGUAGES = [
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
                {LANGUAGES.map((lang) => (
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
                <div className="border-border mt-4 space-y-4 border-t pt-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <label className="text-fg-subtle space-y-1 text-[11px]">
                      <span>Title</span>
                      <input
                        className={inputClass}
                        value={item.title}
                        onChange={(e) => patchLocal(item.id, { title: e.target.value })}
                      />
                    </label>
                    <label className="text-fg-subtle space-y-1 text-[11px]">
                      <span>Language</span>
                      <div className="relative">
                        <select
                          className={cn(inputClass, "cursor-pointer appearance-none pr-8")}
                          value={item.language}
                          onChange={(e) =>
                            patchLocal(item.id, { language: e.target.value })
                          }
                        >
                          {LANGUAGES.map((lang) => (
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
                          onChange={(e) =>
                            patchLocal(item.id, { sourceMode: e.target.value })
                          }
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
                        onChange={(e) => patchLocal(item.id, { content: e.target.value })}
                      />
                    </label>
                  ) : (
                    <div className="border-border bg-surface text-fg-muted rounded-md border px-3 py-2 text-xs">
                      Content is auto-generated live from Profile &amp; Timeline. You can still attach live line notes below.
                    </div>
                  )}

                  {/* Inline Live Notes */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-fg-subtle">
                      <span>Inline Live Notes (displayed beside specific lines)</span>
                      <button
                        type="button"
                        onClick={() => addAnnotation(item)}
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
                            updateAnnotation(item, nIdx, {
                              line: Math.max(1, Number(e.target.value) || 1),
                            })
                          }
                          placeholder="Line"
                        />
                        <input
                          className={inputClass}
                          value={note.label}
                          onChange={(e) =>
                            updateAnnotation(item, nIdx, { label: e.target.value })
                          }
                          placeholder="Tag label"
                        />
                        <input
                          className={inputClass}
                          value={note.body}
                          onChange={(e) =>
                            updateAnnotation(item, nIdx, { body: e.target.value })
                          }
                          placeholder="Note text shown on click"
                        />
                        <button
                          type="button"
                          onClick={() => removeAnnotation(item, nIdx)}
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
                    disabled={busyId === item.id}
                    onClick={() => saveFile(item, true)}
                    className="border-accent/60 bg-accent/15 text-fg hover:bg-accent/25 inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3.5 py-1.5 text-xs disabled:opacity-50"
                  >
                    {busyId === item.id ? (
                      <Loader2 className="text-accent h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="text-accent h-3.5 w-3.5" />
                    )}
                    <span>{busyId === item.id ? "saving..." : "save file"}</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <AdminStatusToast state={toast} onClear={clearToast} />
    </div>
  );
}
