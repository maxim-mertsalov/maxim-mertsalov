"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Copy,
  Download,
  FileJson,
  FileText,
  GitMerge,
  Globe,
  Loader2,
  Plus,
  Rocket,
  RotateCcw,
  Save,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import {
  AdminStatusToast,
  type ToastState,
} from "@components/admin/status-toast";
import {
  hasUnpublishedChanges,
  normalizeResumeDocument,
  type NormalizedResumeDocument,
} from "@/features/resume/defaults";
import {
  parseImportedResumeJson,
  resumeToMarkdown,
} from "@/features/resume/exporters";
import { ResumePreview } from "@/features/resume/resume-preview";
import {
  applyResumeDiffSelections,
  type ResumeDiffDecision,
  type ResumeDiffItem,
} from "@/features/resume/sync-diff";
import { cn } from "@/lib/utils";
import { ResumeContentEditor } from "./content-editor";
import { ResumeStyleLayoutEditor } from "./style-layout-editor";
import { SyncMergeModal } from "./sync-merge-modal";

export type AdminResumeRecord = {
  id: number;
  slug: string;
  name: string;
  isPrimary: boolean;
  isPublic: boolean;
  data: NormalizedResumeDocument;
  publishedData: NormalizedResumeDocument | null;
  pdfUrl: string | null;
  publishedAt: string | null;
  updatedAt: string;
  hasUnpublishedChanges: boolean;
};

const LOCAL_DRAFT_KEY = "resume_fallback_draft_v1";

type EditorTab = "content" | "style" | "versions";

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ResumeEditorWorkspace({
  initialResumes,
  dbOffline = false,
}: {
  initialResumes: AdminResumeRecord[];
  dbOffline?: boolean;
}) {
  const [resumes, setResumes] = useState<AdminResumeRecord[]>(initialResumes);
  const [activeId, setActiveId] = useState<number>(initialResumes[0]?.id ?? 0);
  const activeRecord = useMemo(
    () => resumes.find((r) => r.id === activeId) ?? resumes[0],
    [resumes, activeId]
  );

  const [draft, setDraft] = useState<NormalizedResumeDocument>(() =>
    normalizeResumeDocument(activeRecord?.data)
  );
  const [tab, setTab] = useState<EditorTab>("content");
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState>({ status: "idle" });
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");

  const [mergeState, setMergeState] = useState<{
    items: ResumeDiffItem[];
    unchangedCount: number;
  } | null>(null);

  const notify = (status: "saving" | "saved" | "error", text: string) => {
    setToast({ status, text });
  };

  const restoreLocalBackup = () => {
    try {
      const saved = window.localStorage.getItem(LOCAL_DRAFT_KEY);
      if (!saved) {
        notify("error", "No browser backup found");
        return;
      }
      const parsed = parseImportedResumeJson(JSON.parse(saved), draft);
      setDraft(parsed);
      notify("saved", "Restored draft from browser backup");
    } catch {
      notify("error", "Browser backup is corrupted");
    }
  };

  // Keep local backup updated on every edit for resilience
  useEffect(() => {
    try {
      window.localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage quota issues
    }
  }, [draft]);

  const selectResume = (record: AdminResumeRecord) => {
    setActiveId(record.id);
    setDraft(normalizeResumeDocument(record.data));
    setConfirmDeleteId(null);
  };

  const hasUnsaved = useMemo(() => {
    if (!activeRecord) return false;
    return (
      JSON.stringify(draft) !==
      JSON.stringify(normalizeResumeDocument(activeRecord.data))
    );
  }, [draft, activeRecord]);

  const hasUnpublished = useMemo(() => {
    if (!activeRecord) return true;
    return hasUnpublishedChanges(draft, activeRecord.publishedData);
  }, [draft, activeRecord]);

  const replaceRecord = (updated: AdminResumeRecord) => {
    setResumes((prev) => {
      const mapped = prev.map((r) => {
        if (r.id === updated.id) return updated;
        if (updated.isPrimary && r.isPrimary) return { ...r, isPrimary: false };
        return r;
      });
      return mapped;
    });
  };

  const saveDraft = async () => {
    if (dbOffline || !activeRecord || busy) return;
    setBusy("save");
    notify("saving", "Saving draft...");
    try {
      const res = await fetch(`/api/admin/resumes/${activeRecord.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: draft }),
      });
      const payload = (await res.json()) as {
        resume?: AdminResumeRecord;
        error?: string;
      };
      if (!res.ok || !payload.resume) {
        notify("error", payload.error ?? "Failed to save draft");
        return;
      }
      replaceRecord(payload.resume);
      setDraft(normalizeResumeDocument(payload.resume.data));
      notify("saved", "Draft saved");
    } catch {
      notify("error", "Network error while saving draft");
    } finally {
      setBusy(null);
    }
  };

  const publishRelease = async () => {
    if (dbOffline || !activeRecord || busy) return;
    setBusy("publish");
    notify("saving", "Rendering PDF & publishing release...");
    try {
      const res = await fetch(`/api/admin/resumes/${activeRecord.id}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: draft }),
      });
      const payload = (await res.json()) as {
        resume?: AdminResumeRecord;
        pdfBytes?: number;
        error?: string;
      };
      if (!res.ok || !payload.resume) {
        notify("error", payload.error ?? "Publish failed");
        return;
      }
      replaceRecord(payload.resume);
      setDraft(normalizeResumeDocument(payload.resume.data));
      const kb = payload.pdfBytes ? Math.round(payload.pdfBytes / 1024) : 0;
      notify("saved", `Published release (${kb} KB PDF)`);
    } catch {
      notify("error", "Network error while publishing");
    } finally {
      setBusy(null);
    }
  };

  const revertToPublished = async () => {
    if (dbOffline || !activeRecord?.publishedData || busy) return;
    setBusy("revert");
    notify("saving", "Reverting draft to published release...");
    try {
      const res = await fetch(`/api/admin/resumes/${activeRecord.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "revert" }),
      });
      const payload = (await res.json()) as {
        resume?: AdminResumeRecord;
        error?: string;
      };
      if (!res.ok || !payload.resume) {
        notify("error", payload.error ?? "Revert failed");
        return;
      }
      replaceRecord(payload.resume);
      setDraft(normalizeResumeDocument(payload.resume.data));
      notify("saved", "Draft reverted to published version");
    } catch {
      notify("error", "Network error while reverting");
    } finally {
      setBusy(null);
    }
  };

  const openSyncDiff = async () => {
    if (dbOffline || !activeRecord || busy) return;
    setBusy("diff");
    notify("saving", "Comparing draft with site DB...");
    try {
      const res = await fetch(
        `/api/admin/resumes/${activeRecord.id}/sync-diff`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data: draft }),
        }
      );
      const payload = (await res.json()) as {
        items?: ResumeDiffItem[];
        unchangedCount?: number;
        error?: string;
      };
      if (!res.ok || !payload.items) {
        notify("error", payload.error ?? "Failed to compute diff");
        return;
      }
      setToast({ status: "idle" });
      setMergeState({
        items: payload.items,
        unchangedCount: payload.unchangedCount ?? 0,
      });
    } catch {
      notify("error", "Network error while checking site DB");
    } finally {
      setBusy(null);
    }
  };

  const applyMerge = (decisions: Record<string, ResumeDiffDecision>) => {
    if (!mergeState) return;
    const merged = applyResumeDiffSelections(draft, mergeState.items, decisions);
    setDraft(merged);
    setMergeState(null);
    notify("saved", "Merged into draft — review and Save / Publish");
  };

  // Stateless PDF download: works even when DB and Blob are down!
  const downloadCurrentPdf = async () => {
    if (busy) return;
    setBusy("pdf");
    notify("saving", "Rendering vector PDF...");
    try {
      const res = await fetch("/api/admin/resumes/render-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: activeRecord?.slug ?? "draft",
          data: draft,
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        notify("error", err.error ?? "PDF render failed");
        return;
      }
      const blob = await res.blob();
      const slug = activeRecord?.slug ?? "resume";
      downloadBlob(blob, `${slug}-resume.pdf`);
      notify("saved", "Vector PDF downloaded");
    } catch {
      notify("error", "Failed to render PDF");
    } finally {
      setBusy(null);
    }
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], {
      type: "application/json",
    });
    downloadBlob(blob, `${activeRecord?.slug ?? "resume"}.json`);
    notify("saved", "JSON backup exported");
  };

  const exportMarkdown = () => {
    const md = resumeToMarkdown(draft);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    downloadBlob(blob, `${activeRecord?.slug ?? "resume"}.md`);
    notify("saved", "Obsidian Markdown exported");
  };

  const importJsonFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = parseImportedResumeJson(JSON.parse(text), draft);
      setDraft(parsed);
      notify("saved", "Imported JSON into draft");
    } catch (err) {
      notify("error", (err as Error).message || "Invalid JSON file");
    }
  };

  const createVersion = async (cloneCurrent: boolean) => {
    if (dbOffline || busy) return;
    const cleanSlug = (newSlug || newName)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!newName.trim() || !cleanSlug) {
      notify("error", "Enter a version name and valid slug");
      return;
    }

    setBusy("create");
    notify("saving", "Creating resume version...");
    try {
      const res = await fetch("/api/admin/resumes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName.trim(),
          slug: cleanSlug,
          cloneFromId: cloneCurrent ? activeRecord?.id : undefined,
          data: cloneCurrent ? draft : undefined,
        }),
      });
      const payload = (await res.json()) as {
        resume?: AdminResumeRecord;
        error?: string;
      };
      if (!res.ok || !payload.resume) {
        notify("error", payload.error ?? "Create failed");
        return;
      }
      setResumes((prev) => [...prev, payload.resume!]);
      selectResume(payload.resume);
      setNewName("");
      setNewSlug("");
      notify("saved", `Created "${payload.resume.name}"`);
    } catch {
      notify("error", "Network error");
    } finally {
      setBusy(null);
    }
  };

  const updateMeta = async (
    id: number,
    patch: { isPrimary?: boolean; isPublic?: boolean }
  ) => {
    if (dbOffline || busy) return;
    setBusy("meta");
    notify("saving", "Updating resume settings...");
    try {
      const res = await fetch(`/api/admin/resumes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const payload = (await res.json()) as {
        resume?: AdminResumeRecord;
        error?: string;
      };
      if (!res.ok || !payload.resume) {
        notify("error", payload.error ?? "Update failed");
        return;
      }
      replaceRecord(payload.resume);
      notify("saved", "Updated");
    } catch {
      notify("error", "Network error");
    } finally {
      setBusy(null);
    }
  };

  const deleteVersion = async (id: number) => {
    if (dbOffline || busy) return;
    setBusy("delete");
    notify("saving", "Deleting version...");
    try {
      const res = await fetch(`/api/admin/resumes/${id}`, { method: "DELETE" });
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify("error", payload.error ?? "Delete failed");
        return;
      }
      const remaining = resumes.filter((r) => r.id !== id);
      setResumes(remaining);
      if (activeId === id && remaining[0]) {
        selectResume(remaining[0]);
      }
      setConfirmDeleteId(null);
      notify("saved", "Version deleted");
    } catch {
      notify("error", "Network error");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-5">
      <AdminStatusToast
        state={toast}
        onClear={() => setToast({ status: "idle" })}
      />

      {dbOffline && (
        <div className="border-yellow/40 bg-yellow/10 text-yellow flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <div className="font-medium">Local fallback mode (DB offline)</div>
              <p className="text-fg-muted mt-0.5 text-[11px]">
                Your edits are cached in this browser. You can import/export JSON,
                export Markdown, and render a live vector PDF without the database.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={restoreLocalBackup}
            className="border-yellow/50 bg-bg text-fg hover:border-yellow shrink-0 cursor-pointer rounded-md border px-2.5 py-1 text-[11px]"
          >
            Restore browser backup
          </button>
        </div>
      )}

      <div className="border-border bg-bg flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-fg text-lg font-normal">Resume Editor</h1>
              {!dbOffline && (
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px]",
                    hasUnpublished
                      ? "bg-yellow/15 text-yellow"
                      : "bg-green/15 text-green"
                  )}
                >
                  {hasUnpublished ? "unpublished changes" : "published · in sync"}
                </span>
              )}
              {hasUnsaved && !dbOffline && (
                <span className="bg-accent/15 text-accent rounded-full px-2 py-0.5 text-[10px]">
                  unsaved draft
                </span>
              )}
            </div>
            <p className="text-fg-subtle mt-0.5 text-[11px]">
              {activeRecord
                ? `/${activeRecord.slug} · ${activeRecord.publishedAt ? `published ${activeRecord.publishedAt.slice(0, 10)}` : "never published"}`
                : "local draft"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {!dbOffline && (
            <>
              <button
                type="button"
                onClick={openSyncDiff}
                disabled={Boolean(busy)}
                className="border-border bg-surface text-fg-muted hover:text-fg inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 transition-colors disabled:opacity-50"
              >
                <GitMerge className="text-blue h-3.5 w-3.5" />
                <span>Sync &amp; Merge</span>
              </button>

              {activeRecord?.publishedData && hasUnpublished && (
                <button
                  type="button"
                  onClick={revertToPublished}
                  disabled={Boolean(busy)}
                  className="border-border bg-surface text-fg-muted hover:text-fg inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 transition-colors disabled:opacity-50"
                  title="Discard draft changes and restore published release"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Revert</span>
                </button>
              )}

              <button
                type="button"
                onClick={saveDraft}
                disabled={Boolean(busy) || !hasUnsaved}
                className="border-border bg-surface text-fg hover:border-blue inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 transition-colors disabled:opacity-45"
              >
                {busy === "save" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                <span>Save draft</span>
              </button>

              <button
                type="button"
                onClick={publishRelease}
                disabled={Boolean(busy)}
                className="border-accent/60 bg-accent/15 text-fg hover:bg-accent/25 inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 transition-colors disabled:opacity-50"
              >
                {busy === "publish" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Rocket className="text-accent h-3.5 w-3.5" />
                )}
                <span>Publish release</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={downloadCurrentPdf}
            disabled={Boolean(busy)}
            className="border-border bg-surface-raised text-fg hover:border-green inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 transition-colors disabled:opacity-50"
          >
            {busy === "pdf" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="text-green h-3.5 w-3.5" />
            )}
            <span>PDF</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,470px)_minmax(0,1fr)]">
        <div className="space-y-4">
          <div className="border-border bg-bg flex items-center gap-1 rounded-xl border p-1 text-xs">
            {(
              [
                { id: "content", label: "Content" },
                { id: "style", label: "Layout & Style" },
                { id: "versions", label: "Versions & IO" },
              ] as { id: EditorTab; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "flex-1 cursor-pointer rounded-lg py-1.5 text-center transition-colors",
                  tab === item.id
                    ? "bg-surface-raised text-fg border-border border"
                    : "text-fg-muted hover:text-fg"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          {tab === "content" && (
            <ResumeContentEditor
              doc={draft}
              onChange={setDraft}
              onNotify={notify}
            />
          )}

          {tab === "style" && (
            <ResumeStyleLayoutEditor doc={draft} onChange={setDraft} />
          )}

          {tab === "versions" && (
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
                          item.id === activeRecord?.id && "border-accent/60"
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => selectResume(item)}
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
                              updateMeta(item.id, { isPublic: !item.isPublic })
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
                              onClick={() =>
                                updateMeta(item.id, { isPrimary: true })
                              }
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
                                  onClick={() => deleteVersion(item.id)}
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
                    <div className="text-fg-subtle text-[11px]">
                      Create new version
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        placeholder="Name (e.g. Rust Backend)"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        className="border-border bg-bg text-fg rounded-md border px-2.5 py-1.5 text-xs focus:border-blue focus:outline-none"
                      />
                      <input
                        placeholder="Slug (e.g. rust-backend)"
                        value={newSlug}
                        onChange={(e) => setNewSlug(e.target.value)}
                        className="border-border bg-bg text-fg rounded-md border px-2.5 py-1.5 text-xs focus:border-blue focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => createVersion(true)}
                        disabled={Boolean(busy)}
                        className="border-border bg-surface text-fg hover:border-blue inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-[11px]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        Duplicate current
                      </button>
                      <button
                        type="button"
                        onClick={() => createVersion(false)}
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
                <div className="text-fg">Import &amp; Export (Backup / Obsidian / RxResume)</div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={exportJson}
                    className="border-border bg-surface text-fg hover:border-blue inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-[11px]"
                  >
                    <FileJson className="text-accent h-3.5 w-3.5" />
                    Export JSON
                  </button>

                  <button
                    type="button"
                    onClick={exportMarkdown}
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
                        if (file) void importJsonFile(file);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="xl:sticky xl:top-[70px] xl:self-start">
          <div className="border-border bg-bg/70 rounded-xl border p-4">
            <div className="text-fg-subtle mb-3 flex items-center justify-between text-[11px]">
              <span>Live A4 Preview (draft)</span>
              <span>210 × 297 mm</span>
            </div>
            <ResumePreview data={draft} showPageGuide />
          </div>
        </div>
      </div>

      {mergeState && (
        <SyncMergeModal
          items={mergeState.items}
          unchangedCount={mergeState.unchangedCount}
          onClose={() => setMergeState(null)}
          onApply={applyMerge}
        />
      )}
    </div>
  );
}
