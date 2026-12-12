"use client";

import {
  Download,
  GitMerge,
  Loader2,
  Rocket,
  RotateCcw,
  Save,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AdminResumeRecord } from "./resume-workspace";

export function ResumeToolbar({
  activeRecord,
  dbOffline,
  busy,
  hasUnsaved,
  hasUnpublished,
  onSyncDiff,
  onRevert,
  onSaveDraft,
  onPublish,
  onDownloadPdf,
}: {
  activeRecord: AdminResumeRecord | undefined;
  dbOffline: boolean;
  busy: string | null;
  hasUnsaved: boolean;
  hasUnpublished: boolean;
  onSyncDiff: () => void;
  onRevert: () => void;
  onSaveDraft: () => void;
  onPublish: () => void;
  onDownloadPdf: () => void;
}) {
  return (
    <div className="border-border bg-bg flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4">
      <div>
        <div className="flex flex-wrap items-center gap-2">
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

      <div className="flex flex-wrap items-center gap-2 text-xs">
        {!dbOffline && (
          <>
            <button
              type="button"
              onClick={onSyncDiff}
              disabled={Boolean(busy)}
              className="border-border bg-surface text-fg-muted hover:text-fg inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 transition-colors disabled:opacity-50"
            >
              <GitMerge className="text-blue h-3.5 w-3.5" />
              <span>Sync &amp; Merge</span>
            </button>

            {activeRecord?.publishedData && hasUnpublished && (
              <button
                type="button"
                onClick={onRevert}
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
              onClick={onSaveDraft}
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
              onClick={onPublish}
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
          onClick={onDownloadPdf}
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
  );
}
