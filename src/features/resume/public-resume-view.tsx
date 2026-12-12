"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, Download, FileText } from "lucide-react";
import type { PublicResume } from "@/lib/content";
import { ResumePreview } from "./resume-preview";

export function PublicResumeView({ resume }: { resume: PublicResume }) {
  const [copied, setCopied] = useState(false);

  const pdfInlineUrl = resume.isPrimary
    ? "/resume.pdf"
    : `/api/resume/${encodeURIComponent(resume.slug)}/pdf`;
  const pdfDownloadUrl = `${pdfInlineUrl}?download=1`;

  const copyLink = () => {
    const url = window.location.href;
    navigator.clipboard?.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col md:h-full md:overflow-hidden">
      <div className="border-border bg-surface-raised/40 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-4 py-2 text-xs">
        <div className="text-fg-subtle flex min-w-0 items-center gap-2 text-[11px]">
          <FileText className="text-accent h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            resume / <span className="text-fg">{resume.slug}</span>
          </span>
          {resume.publishedAt && (
            <span className="hidden sm:inline">
              · updated {resume.publishedAt.slice(0, 10)}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <button
            type="button"
            onClick={copyLink}
            className="border-border bg-bg text-fg-muted hover:text-fg inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 transition-colors"
          >
            {copied ? (
              <>
                <Check className="text-green h-3 w-3" />
                <span className="text-green">copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>copy_link</span>
              </>
            )}
          </button>

          <a
            href={pdfInlineUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="border-border bg-bg text-fg-muted hover:text-fg inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 transition-colors"
          >
            <span>open_pdf</span>
            <ArrowUpRight className="h-3 w-3" />
          </a>

          <a
            href={pdfDownloadUrl}
            className="border-accent/60 bg-accent/15 text-fg hover:bg-accent/25 inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 transition-colors"
          >
            <Download className="text-accent h-3 w-3" />
            <span>download_pdf</span>
          </a>
        </div>
      </div>

      <div className="bg-bg/50 flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
        <div className="mx-auto w-full max-w-[820px]">
          <ResumePreview data={resume.data} />
        </div>
      </div>
    </div>
  );
}
