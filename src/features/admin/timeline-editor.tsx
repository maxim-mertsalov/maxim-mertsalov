"use client";

import { useCallback, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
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
import { cn } from "@/lib/utils";

export type AdminTimelineItem = {
  id: number;
  slug: string;
  hash: string;
  ref: string | null;
  kind: string;
  period: string;
  title: string;
  org: string;
  summary: string;
  highlights: string[];
  stack: string[];
  sortOrder: number;
  visible: boolean;
  showInResume: boolean;
};

const inputClass =
  "border-border bg-surface text-fg placeholder:text-fg-subtle focus:border-blue w-full rounded-md border px-3 py-2 text-xs outline-none transition-colors";

function randomHash(): string {
  return Math.random().toString(16).slice(2, 9).padEnd(7, "0");
}

export function TimelineEditor({
  initialEntries,
}: {
  initialEntries: AdminTimelineItem[];
}) {
  const [entries, setEntries] = useState(initialEntries);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [toast, setToast] = useState<ToastState>({ status: "idle" });

  const clearToast = useCallback(() => setToast({ status: "idle" }), []);

  const [newEntry, setNewEntry] = useState({
    slug: "",
    hash: randomHash(),
    ref: "tag: milestone",
    kind: "work" as "work" | "education" | "project" | "milestone",
    period: "",
    title: "",
    org: "",
    summary: "",
    highlightsText: "",
    stackText: "",
  });

  const saveEntry = async (entry: AdminTimelineItem) => {
    setBusyId(entry.id);
    setToast({ status: "saving", text: `Saving "${entry.title}"...` });
    try {
      const res = await fetch(`/api/admin/timeline/${entry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hash: entry.hash,
          ref: entry.ref,
          kind: entry.kind,
          period: entry.period,
          title: entry.title,
          org: entry.org,
          summary: entry.summary,
          highlights: entry.highlights,
          stack: entry.stack,
          visible: entry.visible,
          sortOrder: entry.sortOrder,
          showInResume: entry.showInResume,
        }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setToast({ status: "error", text: data.error ?? "Failed to update entry" });
        return;
      }
      setToast({ status: "saved", text: `Saved "${entry.title}"` });
      setEditingId(null);
    } catch {
      setToast({ status: "error", text: "Network error while saving." });
    } finally {
      setBusyId(null);
    }
  };

  const toggleVisible = async (entry: AdminTimelineItem) => {
    const updated = { ...entry, visible: !entry.visible };
    setEntries((prev) => prev.map((item) => (item.id === entry.id ? updated : item)));
    await saveEntry(updated);
  };

  const moveOrder = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= entries.length) return;

    const reordered = [...entries];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);

    const normalized = reordered.map((item, idx) => ({ ...item, sortOrder: idx }));
    setEntries(normalized);

    setToast({ status: "saving", text: "Saving timeline order..." });
    try {
      const results = await Promise.all(
        [normalized[index], normalized[target]].map((item) =>
          fetch(`/api/admin/timeline/${item.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sortOrder: item.sortOrder }),
          })
        )
      );
      if (results.every((r) => r.ok)) {
        setToast({ status: "saved", text: "Timeline order saved" });
      } else {
        setToast({ status: "error", text: "Failed to save order" });
      }
    } catch {
      setToast({ status: "error", text: "Network error while reordering." });
    }
  };

  const removeEntry = async (id: number) => {
    setBusyId(id);
    setToast({ status: "saving", text: "Deleting milestone..." });
    try {
      const res = await fetch(`/api/admin/timeline/${id}`, { method: "DELETE" });
      if (res.ok) {
        setEntries((prev) => prev.filter((item) => item.id !== id));
        setToast({ status: "saved", text: "Milestone deleted" });
      } else {
        setToast({ status: "error", text: "Failed to delete milestone" });
      }
    } catch {
      setToast({ status: "error", text: "Network error while deleting." });
    } finally {
      setBusyId(null);
    }
  };

  const createEntry = async () => {
    setToast({ status: "saving", text: "Creating milestone..." });
    const slug =
      newEntry.slug.trim() ||
      newEntry.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    const res = await fetch("/api/admin/timeline", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug,
        hash: newEntry.hash.trim() || randomHash(),
        ref: newEntry.ref.trim() || null,
        kind: newEntry.kind,
        period: newEntry.period.trim(),
        title: newEntry.title.trim(),
        org: newEntry.org.trim(),
        summary: newEntry.summary.trim(),
        highlights: newEntry.highlightsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        stack: newEntry.stackText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        sortOrder: entries.length,
        visible: true,
      }),
    });

    const payload = (await res.json()) as { entry?: AdminTimelineItem; error?: string };
    if (!res.ok || !payload.entry) {
      setToast({ status: "error", text: payload.error ?? "Failed to create entry" });
      return;
    }

    setEntries((prev) => [...prev, payload.entry!]);
    setCreating(false);
    setNewEntry({
      slug: "",
      hash: randomHash(),
      ref: "tag: milestone",
      kind: "work",
      period: "",
      title: "",
      org: "",
      summary: "",
      highlightsText: "",
      stackText: "",
    });
    setToast({ status: "saved", text: `Created "${payload.entry.title}"` });
  };

  const patchLocal = (id: number, patch: Partial<AdminTimelineItem>) => {
    setEntries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-fg text-2xl font-normal">Career Timeline</h1>
          <p className="text-fg-muted mt-1 text-xs">
            Controls the sticky git-log timeline on the home page.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreating((prev) => !prev)}
          className="border-accent/60 bg-accent/15 text-fg hover:bg-accent/25 inline-flex cursor-pointer items-center gap-2 rounded-md border px-3.5 py-2 text-xs transition-colors"
        >
          <Plus className="text-accent h-3.5 w-3.5" />
          <span>{creating ? "cancel" : "new milestone"}</span>
        </button>
      </div>

      {creating && (
        <div className="border-accent/50 bg-bg space-y-4 rounded-xl border p-5">
          <div className="text-accent text-xs">[new commit]</div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              className={inputClass}
              placeholder="Title (required)"
              value={newEntry.title}
              onChange={(e) => setNewEntry({ ...newEntry, title: e.target.value })}
            />
            <input
              className={inputClass}
              placeholder="Org / Context (required)"
              value={newEntry.org}
              onChange={(e) => setNewEntry({ ...newEntry, org: e.target.value })}
            />
            <input
              className={inputClass}
              placeholder="Period (e.g. May 2026 – Present)"
              value={newEntry.period}
              onChange={(e) => setNewEntry({ ...newEntry, period: e.target.value })}
            />
            <input
              className={inputClass}
              placeholder="slug (auto if empty)"
              value={newEntry.slug}
              onChange={(e) => setNewEntry({ ...newEntry, slug: e.target.value })}
            />
            <input
              className={inputClass}
              placeholder="git hash (7 chars)"
              value={newEntry.hash}
              onChange={(e) => setNewEntry({ ...newEntry, hash: e.target.value })}
            />
            <input
              className={inputClass}
              placeholder="ref badge (e.g. tag: backend)"
              value={newEntry.ref}
              onChange={(e) => setNewEntry({ ...newEntry, ref: e.target.value })}
            />
          </div>

          <input
            className={inputClass}
            placeholder="Short summary"
            value={newEntry.summary}
            onChange={(e) => setNewEntry({ ...newEntry, summary: e.target.value })}
          />
          <textarea
            rows={3}
            className={inputClass}
            placeholder="Highlights (one bullet per line)"
            value={newEntry.highlightsText}
            onChange={(e) =>
              setNewEntry({ ...newEntry, highlightsText: e.target.value })
            }
          />
          <input
            className={inputClass}
            placeholder="Stack (comma separated: Rust, Tokio, Redis)"
            value={newEntry.stackText}
            onChange={(e) => setNewEntry({ ...newEntry, stackText: e.target.value })}
          />

          <button
            type="button"
            onClick={createEntry}
            className="border-border bg-surface-raised text-fg hover:border-accent/60 inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs"
          >
            <Save className="h-3.5 w-3.5" />
            <span>create entry</span>
          </button>
        </div>
      )}

      <div className="space-y-3">
        {entries.map((entry, idx) => {
          const isEditing = editingId === entry.id;
          return (
            <div
              key={entry.id}
              className={cn(
                "rounded-xl border p-4 transition-colors",
                entry.visible ? "border-border bg-bg" : "border-border/50 bg-bg/40 opacity-70"
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-accent">{entry.hash}</span>
                    {entry.ref && (
                      <span className="border-border bg-surface text-blue rounded border px-1.5 py-0.5 text-[10px]">
                        {entry.ref}
                      </span>
                    )}
                    <span className="text-fg-subtle">{entry.period}</span>
                  </div>
                  <div className="text-fg mt-1 text-sm">{entry.title}</div>
                  <div className="text-fg-muted text-xs">{entry.org}</div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveOrder(idx, -1)}
                    disabled={idx === 0}
                    className="border-border text-fg-muted hover:text-fg flex h-7 w-7 cursor-pointer items-center justify-center rounded border disabled:opacity-30"
                    aria-label="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveOrder(idx, 1)}
                    disabled={idx === entries.length - 1}
                    className="border-border text-fg-muted hover:text-fg flex h-7 w-7 cursor-pointer items-center justify-center rounded border disabled:opacity-30"
                    aria-label="Move down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleVisible(entry)}
                    className="border-border text-fg-muted hover:text-fg flex h-7 w-7 cursor-pointer items-center justify-center rounded border"
                    aria-label={entry.visible ? "Hide entry" : "Show entry"}
                  >
                    {entry.visible ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(isEditing ? null : entry.id)}
                    className="border-border bg-surface text-fg-muted hover:text-fg cursor-pointer rounded border px-2.5 py-1 text-xs"
                  >
                    {isEditing ? "close" : "edit"}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === entry.id}
                    onClick={() => removeEntry(entry.id)}
                    className="border-border text-red hover:border-red/60 flex h-7 w-7 cursor-pointer items-center justify-center rounded border"
                    aria-label="Delete entry"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {isEditing && (
                <div className="border-border mt-4 space-y-3 border-t pt-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                      className={inputClass}
                      value={entry.title}
                      onChange={(e) => patchLocal(entry.id, { title: e.target.value })}
                      placeholder="Title"
                    />
                    <input
                      className={inputClass}
                      value={entry.org}
                      onChange={(e) => patchLocal(entry.id, { org: e.target.value })}
                      placeholder="Organization"
                    />
                    <input
                      className={inputClass}
                      value={entry.period}
                      onChange={(e) => patchLocal(entry.id, { period: e.target.value })}
                      placeholder="Period"
                    />
                    <input
                      className={inputClass}
                      value={entry.hash}
                      onChange={(e) => patchLocal(entry.id, { hash: e.target.value })}
                      placeholder="Hash"
                    />
                    <input
                      className={inputClass}
                      value={entry.ref ?? ""}
                      onChange={(e) =>
                        patchLocal(entry.id, { ref: e.target.value || null })
                      }
                      placeholder="Ref badge"
                    />
                    <input
                      className={inputClass}
                      value={entry.stack.join(", ")}
                      onChange={(e) =>
                        patchLocal(entry.id, {
                          stack: e.target.value
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      placeholder="Stack (comma separated)"
                    />
                  </div>

                  <input
                    className={inputClass}
                    value={entry.summary}
                    onChange={(e) => patchLocal(entry.id, { summary: e.target.value })}
                    placeholder="Summary"
                  />

                  <textarea
                    rows={3}
                    className={inputClass}
                    value={entry.highlights.join("\n")}
                    onChange={(e) =>
                      patchLocal(entry.id, {
                        highlights: e.target.value
                          .split("\n")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="Highlights (one per line)"
                  />

                  <button
                    type="button"
                    disabled={busyId === entry.id}
                    onClick={() => saveEntry(entry)}
                    className="border-accent/60 bg-accent/15 text-fg hover:bg-accent/25 inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3.5 py-1.5 text-xs disabled:opacity-50"
                  >
                    {busyId === entry.id ? (
                      <Loader2 className="text-accent h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="text-accent h-3.5 w-3.5" />
                    )}
                    <span>{busyId === entry.id ? "saving..." : "save"}</span>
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
