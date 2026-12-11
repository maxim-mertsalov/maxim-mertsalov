"use client";

import { ArrowUpRight, Braces, Code2 } from "lucide-react";
import type { AboutAnnotation } from "@/db/schema";

type CodeSymbol = {
  kind: string;
  name: string;
  line: number;
};

const SYMBOL_PATTERNS: { kind: string; regex: RegExp }[] = [
  { kind: "struct", regex: /^\s*(?:pub(?:\([^)]+\))?\s+)?struct\s+([A-Za-z_]\w*)/ },
  { kind: "enum", regex: /^\s*(?:pub(?:\([^)]+\))?\s+)?enum\s+([A-Za-z_]\w*)/ },
  { kind: "trait", regex: /^\s*(?:pub(?:\([^)]+\))?\s+)?trait\s+([A-Za-z_]\w*)/ },
  { kind: "impl", regex: /^\s*impl(?:<[^>]+>)?\s+([A-Za-z_][\w:<> ]*)\s*\{/ },
  { kind: "fn", regex: /^\s*(?:pub(?:\([^)]+\))?\s+)?(?:async\s+)?fn\s+([A-Za-z_]\w*)/ },
  { kind: "const", regex: /^\s*(?:pub(?:\([^)]+\))?\s+)?const\s+([A-Za-z_]\w*)/ },
  { kind: "class", regex: /^\s*(?:export\s+)?(?:public\s+)?class\s+([A-Za-z_]\w*)/ },
  { kind: "interface", regex: /^\s*(?:export\s+)?interface\s+([A-Za-z_]\w*)/ },
  { kind: "type", regex: /^\s*(?:export\s+)?type\s+([A-Za-z_]\w*)\s*=/ },
  { kind: "fn", regex: /^\s*(?:export\s+)?(?:async\s+)?function\s+([A-Za-z_]\w*)/ },
];

function extractSymbols(content: string): CodeSymbol[] {
  const symbols: CodeSymbol[] = [];
  const lines = content.split("\n");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const pattern of SYMBOL_PATTERNS) {
      const match = line.match(pattern.regex);
      if (match) {
        symbols.push({
          kind: pattern.kind,
          name: match[1].trim(),
          line: i + 1,
        });
        break;
      }
    }
  }

  return symbols;
}

export function CodeOutlinePreview({
  content,
  language,
  notes,
}: {
  content: string;
  language: string;
  notes: AboutAnnotation[];
}) {
  const lines = content.split("\n");
  const symbols = extractSymbols(content);
  const nonEmptyLines = lines.filter((l) => l.trim().length > 0).length;

  return (
    <div className="space-y-4 text-xs">
      <div className="border-border bg-bg rounded-xl border p-4">
        <div className="text-fg-subtle flex items-center gap-1.5 text-[11px]">
          <Code2 className="text-accent h-3.5 w-3.5" />
          <span>code metrics</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="border-border bg-surface rounded-md border py-2">
            <div className="text-fg">{language}</div>
            <div className="text-fg-subtle text-[10px]">lang</div>
          </div>
          <div className="border-border bg-surface rounded-md border py-2">
            <div className="text-fg">{nonEmptyLines}</div>
            <div className="text-fg-subtle text-[10px]">loc</div>
          </div>
          <div className="border-border bg-surface rounded-md border py-2">
            <div className="text-fg">{symbols.length}</div>
            <div className="text-fg-subtle text-[10px]">symbols</div>
          </div>
        </div>
      </div>

      {symbols.length > 0 && (
        <div className="border-border bg-bg rounded-xl border p-4">
          <div className="text-fg-subtle flex items-center gap-1.5 text-[11px]">
            <Braces className="text-blue h-3.5 w-3.5" />
            <span>symbol outline</span>
          </div>
          <div className="mt-3 space-y-1.5">
            {symbols.map((sym, idx) => (
              <div
                key={`${sym.kind}-${sym.name}-${idx}`}
                className="border-border/60 bg-surface/60 flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span className="text-accent shrink-0 text-[10px]">
                    {sym.kind}
                  </span>
                  <span className="text-fg truncate">{sym.name}</span>
                </div>
                <span className="text-fg-subtle shrink-0 text-[10px]">
                  :{sym.line}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {notes.length > 0 && (
        <div className="border-border bg-bg space-y-2.5 rounded-xl border p-4">
          <div className="text-accent text-[11px]">live notes</div>
          {notes.map((note, idx) => (
            <div
              key={idx}
              className="border-border bg-surface rounded-md border p-3"
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-fg">{note.label}</span>
                <span className="text-fg-subtle">line {note.line}</span>
              </div>
              <p className="text-fg-muted mt-1 leading-relaxed">{note.body}</p>
              {note.href && (
                <a
                  href={note.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue mt-1.5 inline-flex items-center gap-1 hover:underline"
                >
                  <span>open link</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
