"use client";

import { useState } from "react";
import { Check, GitMerge, Pencil, X } from "lucide-react";
import {
  getEditableSeedText,
  type ResumeDiffDecision,
  type ResumeDiffItem,
} from "@/features/resume/sync-diff";
import { cn } from "@/lib/utils";

type Props = {
  items: ResumeDiffItem[];
  unchangedCount: number;
  onClose: () => void;
  onApply: (decisions: Record<string, ResumeDiffDecision>) => void;
};

export function SyncMergeModal({
  items,
  unchangedCount,
  onClose,
  onApply,
}: Props) {
  const [decisions, setDecisions] = useState<Record<string, ResumeDiffDecision>>(
    () => {
      const initial: Record<string, ResumeDiffDecision> = {};
      for (const item of items) {
        // Default to keeping custom edits safe; newly added items default to keep until opted in
        initial[item.id] = { choice: "keep" };
      }
      return initial;
    }
  );

  const selectedCount = Object.values(decisions).filter(
    (d) => d.choice !== "keep"
  ).length;

  const setChoice = (
    item: ResumeDiffItem,
    choice: ResumeDiffDecision["choice"]
  ) => {
    setDecisions((prev) => ({
      ...prev,
      [item.id]: {
        choice,
        customText:
          choice === "custom"
            ? (prev[item.id]?.customText ?? getEditableSeedText(item))
            : prev[item.id]?.customText,
      },
    }));
  };

  const setCustomText = (id: string, customText: string) => {
    setDecisions((prev) => ({
      ...prev,
      [id]: { choice: "custom", customText },
    }));
  };

  const setAll = (choice: "keep" | "incoming") => {
    const next: Record<string, ResumeDiffDecision> = {};
    for (const item of items) {
      next[item.id] = { choice };
    }
    setDecisions(next);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sync and merge from site database"
    >
      <div className="border-border bg-surface flex max-h-[88dvh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border shadow-2xl">
        <div className="border-border bg-bg flex items-center justify-between gap-3 border-b px-5 py-3.5">
          <div className="flex items-center gap-2 text-xs">
            <GitMerge className="text-accent h-4 w-4" />
            <span className="text-fg">Sync &amp; Merge from Site DB</span>
            <span className="text-fg-subtle text-[11px]">
              ({items.length} diff{items.length === 1 ? "" : "s"} ·{" "}
              {unchangedCount} up to date)
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-fg-muted hover:text-fg cursor-pointer rounded p-1"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="p-10 text-center text-xs">
            <div className="bg-green/15 text-green mx-auto flex h-10 w-10 items-center justify-center rounded-full">
              <Check className="h-5 w-5" />
            </div>
            <p className="text-fg mt-3">
              Resume draft is already in sync with Profile, Timeline, and Projects.
            </p>
            <p className="text-fg-subtle mt-1">
              {unchangedCount} fields checked with no differences.
            </p>
          </div>
        ) : (
          <>
            <div className="border-border bg-bg/50 flex flex-wrap items-center justify-between gap-2 border-b px-5 py-2.5 text-[11px]">
              <span className="text-fg-muted">
                Compare each field before applying. Nothing is overwritten unless
                you pick it.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAll("incoming")}
                  className="border-border bg-surface text-fg-muted hover:text-fg cursor-pointer rounded border px-2 py-1"
                >
                  select all site
                </button>
                <button
                  type="button"
                  onClick={() => setAll("keep")}
                  className="border-border bg-surface text-fg-muted hover:text-fg cursor-pointer rounded border px-2 py-1"
                >
                  keep all mine
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-5 text-xs">
              {items.map((item) => {
                const decision = decisions[item.id] ?? { choice: "keep" };

                return (
                  <div
                    key={item.id}
                    className="border-border bg-bg rounded-xl border p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-fg">{item.label}</span>
                        <span
                          className={cn(
                            "rounded px-1.5 py-0.5 text-[10px]",
                            item.kind === "added"
                              ? "bg-green/15 text-green"
                              : "bg-accent/15 text-accent"
                          )}
                        >
                          {item.kind}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setChoice(item, "keep")}
                          className={cn(
                            "cursor-pointer rounded border px-2.5 py-1 text-[11px] transition-colors",
                            decision.choice === "keep"
                              ? "border-blue bg-blue/15 text-fg"
                              : "border-border bg-surface text-fg-muted hover:text-fg"
                          )}
                        >
                          Keep mine
                        </button>
                        <button
                          type="button"
                          onClick={() => setChoice(item, "incoming")}
                          className={cn(
                            "cursor-pointer rounded border px-2.5 py-1 text-[11px] transition-colors",
                            decision.choice === "incoming"
                              ? "border-green bg-green/15 text-fg"
                              : "border-border bg-surface text-fg-muted hover:text-fg"
                          )}
                        >
                          Use site
                        </button>
                        {item.editableField !== "none" && (
                          <button
                            type="button"
                            onClick={() => setChoice(item, "custom")}
                            className={cn(
                              "inline-flex cursor-pointer items-center gap-1 rounded border px-2.5 py-1 text-[11px] transition-colors",
                              decision.choice === "custom"
                                ? "border-accent bg-accent/15 text-fg"
                                : "border-border bg-surface text-fg-muted hover:text-fg"
                            )}
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                      <div
                        className={cn(
                          "rounded-lg border p-3",
                          decision.choice === "keep"
                            ? "border-blue/50 bg-blue/5"
                            : "border-border/70 bg-surface/40"
                        )}
                      >
                        <div className="text-fg-subtle mb-1.5 text-[10px] uppercase tracking-wider">
                          Before (in resume)
                        </div>
                        <pre className="text-fg-muted whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed">
                          {item.currentText}
                        </pre>
                      </div>

                      <div
                        className={cn(
                          "rounded-lg border p-3",
                          decision.choice === "incoming"
                            ? "border-green/50 bg-green/5"
                            : "border-border/70 bg-surface/40"
                        )}
                      >
                        <div className="text-fg-subtle mb-1.5 text-[10px] uppercase tracking-wider">
                          After (from site DB)
                        </div>
                        <pre className="text-fg whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed">
                          {item.incomingText}
                        </pre>
                      </div>
                    </div>

                    {decision.choice === "custom" && (
                      <div className="mt-3">
                        <div className="text-accent mb-1 text-[10px]">
                          Custom merged{" "}
                          {item.editableField === "markdown"
                            ? "description (Markdown · use - for bullets)"
                            : "value"}
                        </div>
                        <textarea
                          rows={item.editableField === "markdown" ? 4 : 3}
                          value={decision.customText ?? ""}
                          onChange={(e) => setCustomText(item.id, e.target.value)}
                          className="border-accent/60 bg-surface text-fg focus:border-accent w-full rounded-md border p-2.5 text-xs focus:outline-none"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        <div className="border-border bg-bg flex items-center justify-between gap-3 border-t px-5 py-3 text-xs">
          <button
            type="button"
            onClick={onClose}
            className="border-border bg-surface text-fg-muted hover:text-fg cursor-pointer rounded-md border px-3 py-1.5"
          >
            Cancel
          </button>

          {items.length > 0 && (
            <button
              type="button"
              onClick={() => onApply(decisions)}
              disabled={selectedCount === 0}
              className="border-accent/60 bg-accent/15 text-fg hover:bg-accent/25 cursor-pointer rounded-md border px-3.5 py-1.5 transition-colors disabled:cursor-not-allowed disabled:opacity-40"
            >
              Apply {selectedCount} selected to draft
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
