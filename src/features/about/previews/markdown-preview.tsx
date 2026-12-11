"use client";

import { List } from "lucide-react";
import { SimpleMarkdown } from "@components/markdown/simple-markdown";

function extractHeadings(markdown: string): { level: number; text: string }[] {
  const headings: { level: number; text: string }[] = [];
  for (const line of markdown.split("\n")) {
    const match = line.trim().match(/^(#{1,3})\s+(.+)$/);
    if (match) {
      headings.push({
        level: match[1].length,
        text: match[2].replace(/[`*]/g, ""),
      });
    }
  }
  return headings;
}

export function MarkdownPreview({ content }: { content: string }) {
  const headings = extractHeadings(content);

  return (
    <div className="space-y-4">
      {headings.length > 1 && (
        <div className="border-border bg-bg rounded-xl border p-3.5 text-xs">
          <div className="text-fg-subtle flex items-center gap-1.5 text-[11px]">
            <List className="text-accent h-3.5 w-3.5" />
            <span>outline</span>
          </div>
          <div className="mt-2 space-y-1">
            {headings.map((h, idx) => (
              <div
                key={idx}
                className="text-fg-muted truncate text-[11px]"
                style={{ paddingLeft: `${(h.level - 1) * 10}px` }}
              >
                <span className="text-fg-subtle mr-1.5">
                  {"#".repeat(h.level)}
                </span>
                {h.text}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="border-border bg-bg rounded-xl border p-5">
        <SimpleMarkdown content={content} />
      </div>
    </div>
  );
}
