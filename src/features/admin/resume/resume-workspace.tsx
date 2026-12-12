"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle } from "lucide-react";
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
import {
  apiCreateResume,
  apiDeleteResume,
  apiFetchSyncDiff,
  apiPublishResume,
  apiRenderPdf,
  apiRevertResume,
  apiSaveDraft,
  apiUpdateResumeMeta,
} from "./resume-api";
import { ResumeToolbar } from "./resume-toolbar";
import { ResumeStyleLayoutEditor } from "./style-layout-editor";
import { SyncMergeModal } from "./sync-merge-modal";
import { ResumeVersionsIoPanel } from "./versions-io-panel";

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
  const [mergeState, setMergeState] = useState<{
    items: ResumeDiffItem[];
    unchangedCount: number;
  } | null>(null);

  const notify = (status: "saving" | "saved" | "error", text: string) => {
    setToast({ status, text });
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage quota issues
    }
  }, [draft]);

  const hasUnsaved = useMemo(
    () =>
      Boolean(activeRecord) &&
      JSON.stringify(draft) !==
        JSON.stringify(normalizeResumeDocument(activeRecord!.data)),
    [draft, activeRecord]
  );

  const hasUnpublished = useMemo(
    () =>
      !activeRecord || hasUnpublishedChanges(draft, activeRecord.publishedData),
    [draft, activeRecord]
  );

  const replaceRecord = (updated: AdminResumeRecord) => {
    setResumes((prev) =>
      prev.map((r) => {
        if (r.id === updated.id) return updated;
        if (updated.isPrimary && r.isPrimary) return { ...r, isPrimary: false };
        return r;
      })
    );
  };

  const selectResume = (record: AdminResumeRecord) => {
    setActiveId(record.id);
    setDraft(normalizeResumeDocument(record.data));
  };

  const runAction = async (
    key: string,
    savingMsg: string,
    fn: () => Promise<void>
  ) => {
    if (busy) return false;
    setBusy(key);
    notify("saving", savingMsg);
    try {
      await fn();
      return true;
    } catch (err) {
      notify("error", (err as Error).message || "Request failed");
      return false;
    } finally {
      setBusy(null);
    }
  };

  const handleSaveDraft = () => {
    if (dbOffline || !activeRecord) return;
    void runAction("save", "Saving draft...", async () => {
      const updated = await apiSaveDraft(activeRecord.id, draft);
      replaceRecord(updated);
      setDraft(normalizeResumeDocument(updated.data));
      notify("saved", "Draft saved");
    });
  };

  const handlePublish = () => {
    if (dbOffline || !activeRecord) return;
    void runAction("publish", "Rendering PDF & publishing release...", async () => {
      const { resume, pdfBytes } = await apiPublishResume(activeRecord.id, draft);
      replaceRecord(resume);
      setDraft(normalizeResumeDocument(resume.data));
      notify("saved", `Published release (${Math.round(pdfBytes / 1024)} KB PDF)`);
    });
  };

  const handleRevert = () => {
    if (dbOffline || !activeRecord?.publishedData) return;
    void runAction("revert", "Reverting draft...", async () => {
      const reverted = await apiRevertResume(activeRecord.id);
      replaceRecord(reverted);
      setDraft(normalizeResumeDocument(reverted.data));
      notify("saved", "Reverted draft to published version");
    });
  };

  const handleSyncDiff = () => {
    if (dbOffline || !activeRecord) return;
    void runAction("diff", "Comparing draft with site DB...", async () => {
      const diff = await apiFetchSyncDiff(activeRecord.id, draft);
      setToast({ status: "idle" });
      setMergeState(diff);
    });
  };

  const handleDownloadPdf = () => {
    void runAction("pdf", "Rendering vector PDF...", async () => {
      const slug = activeRecord?.slug ?? "resume";
      const blob = await apiRenderPdf(slug, draft);
      downloadBlob(blob, `${slug}-resume.pdf`);
      notify("saved", "Vector PDF downloaded");
    });
  };

  const handleCreateVersion = async (
    name: string,
    slug: string,
    cloneCurrent: boolean
  ) => {
    if (dbOffline || busy) return false;
    const cleanSlug = (slug || name)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!name.trim() || !cleanSlug) {
      notify("error", "Enter a version name and valid slug");
      return false;
    }

    return runAction("create", "Creating version...", async () => {
      const created = await apiCreateResume({
        name: name.trim(),
        slug: cleanSlug,
        cloneFromId: cloneCurrent ? activeRecord?.id : undefined,
        data: cloneCurrent ? draft : undefined,
      });
      setResumes((prev) => [...prev, created]);
      selectResume(created);
      notify("saved", `Created "${created.name}"`);
    });
  };

  const handleUpdateMeta = (
    id: number,
    patch: { isPrimary?: boolean; isPublic?: boolean }
  ) => {
    if (dbOffline) return;
    void runAction("meta", "Updating settings...", async () => {
      replaceRecord(await apiUpdateResumeMeta(id, patch));
      notify("saved", "Updated");
    });
  };

  const handleDeleteVersion = (id: number) => {
    if (dbOffline) return;
    void runAction("delete", "Deleting version...", async () => {
      await apiDeleteResume(id);
      const remaining = resumes.filter((r) => r.id !== id);
      setResumes(remaining);
      if (activeId === id && remaining[0]) selectResume(remaining[0]);
      notify("saved", "Version deleted");
    });
  };

  const restoreLocalBackup = () => {
    try {
      const saved = window.localStorage.getItem(LOCAL_DRAFT_KEY);
      if (!saved) {
        notify("error", "No browser backup found");
        return;
      }
      setDraft(parseImportedResumeJson(JSON.parse(saved), draft));
      notify("saved", "Restored draft from browser backup");
    } catch {
      notify("error", "Browser backup is corrupted");
    }
  };

  const applyMerge = (decisions: Record<string, ResumeDiffDecision>) => {
    if (!mergeState) return;
    setDraft(applyResumeDiffSelections(draft, mergeState.items, decisions));
    setMergeState(null);
    notify("saved", "Merged into draft — review and Save / Publish");
  };

  return (
    <div className="space-y-5">
      <AdminStatusToast state={toast} onClear={() => setToast({ status: "idle" })} />

      {dbOffline && (
        <div className="border-yellow/40 bg-yellow/10 text-yellow flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <div className="font-medium">Local fallback mode (DB offline)</div>
              <p className="text-fg-muted mt-0.5 text-[11px]">
                Edits are cached locally. Import/export JSON or render a vector PDF
                without the database.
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

      <ResumeToolbar
        activeRecord={activeRecord}
        dbOffline={dbOffline}
        busy={busy}
        hasUnsaved={hasUnsaved}
        hasUnpublished={hasUnpublished}
        onSyncDiff={handleSyncDiff}
        onRevert={handleRevert}
        onSaveDraft={handleSaveDraft}
        onPublish={handlePublish}
        onDownloadPdf={handleDownloadPdf}
      />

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
            <ResumeContentEditor doc={draft} onChange={setDraft} onNotify={notify} />
          )}

          {tab === "style" && (
            <ResumeStyleLayoutEditor doc={draft} onChange={setDraft} />
          )}

          {tab === "versions" && (
            <ResumeVersionsIoPanel
              resumes={resumes}
              activeId={activeRecord?.id ?? 0}
              dbOffline={dbOffline}
              busy={busy}
              onSelect={selectResume}
              onCreateVersion={handleCreateVersion}
              onUpdateMeta={handleUpdateMeta}
              onDeleteVersion={handleDeleteVersion}
              onExportJson={() => {
                downloadBlob(
                  new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" }),
                  `${activeRecord?.slug ?? "resume"}.json`
                );
                notify("saved", "JSON backup exported");
              }}
              onExportMarkdown={() => {
                downloadBlob(
                  new Blob([resumeToMarkdown(draft)], {
                    type: "text/markdown;charset=utf-8",
                  }),
                  `${activeRecord?.slug ?? "resume"}.md`
                );
                notify("saved", "Obsidian Markdown exported");
              }}
              onImportJson={(file) => {
                void file
                  .text()
                  .then((text) => {
                    setDraft(parseImportedResumeJson(JSON.parse(text), draft));
                    notify("saved", "Imported JSON into draft");
                  })
                  .catch((err: Error) =>
                    notify("error", err.message || "Invalid JSON file")
                  );
              }}
              onRestoreBackup={restoreLocalBackup}
            />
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
