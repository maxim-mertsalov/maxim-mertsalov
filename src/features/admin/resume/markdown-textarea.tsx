"use client";

import { useRef } from "react";
import { Bold, Italic, List, Strikethrough } from "lucide-react";
import { INPUT_CLS } from "./editor-primitives";

interface MarkdownTextareaProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  rows?: number;
  allowList?: boolean;
}

export function MarkdownTextarea({
  value,
  onChange,
  label,
  placeholder,
  rows = 3,
  allowList = false,
}: MarkdownTextareaProps) {
  const ref = useRef<HTMLTextAreaElement>(null);

  const restoreSelection = (start: number, end: number) => {
    requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(start, end);
    });
  };

  const wrapSelection = (marker: string, fallbackText: string) => {
    const el = ref.current;
    if (!el) return;

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end);
    const mLen = marker.length;

    const hasOuter =
      start >= mLen &&
      value.slice(start - mLen, start) === marker &&
      value.slice(end, end + mLen) === marker;

    if (hasOuter) {
      const next =
        value.slice(0, start - mLen) + selected + value.slice(end + mLen);
      onChange(next);
      restoreSelection(start - mLen, end - mLen);
      return;
    }

    if (
      selected.length >= mLen * 2 &&
      selected.startsWith(marker) &&
      selected.endsWith(marker)
    ) {
      const unwrapped = selected.slice(mLen, -mLen);
      const next = value.slice(0, start) + unwrapped + value.slice(end);
      onChange(next);
      restoreSelection(start, start + unwrapped.length);
      return;
    }

    const inner = selected || fallbackText;
    const next = value.slice(0, start) + marker + inner + marker + value.slice(end);
    onChange(next);
    restoreSelection(start + mLen, start + mLen + inner.length);
  };

  const toggleBulletList = () => {
    const el = ref.current;
    if (!el) return;

    const start = el.selectionStart;
    const end = el.selectionEnd;

    const lineStart = value.lastIndexOf("\n", Math.max(0, start - 1)) + 1;
    const rawLineEnd = value.indexOf("\n", end);
    const lineEnd = rawLineEnd === -1 ? value.length : rawLineEnd;

    const block = value.slice(lineStart, lineEnd);
    const lines = block.split("\n");
    const nonEmpty = lines.filter((l) => l.trim().length > 0);
    const allBulleted =
      nonEmpty.length > 0 && nonEmpty.every((l) => /^\s*[-*•]\s+/.test(l));

    const transformed = lines
      .map((line) => {
        if (!line.trim()) return line;
        return allBulleted
          ? line.replace(/^(\s*)[-*•]\s+/, "$1")
          : `- ${line.replace(/^\s*[-*•]\s+/, "")}`;
      })
      .join("\n");

    const next = value.slice(0, lineStart) + transformed + value.slice(lineEnd);
    onChange(next);
    restoreSelection(lineStart, lineStart + transformed.length);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!(e.metaKey || e.ctrlKey)) return;
    const key = e.key.toLowerCase();
    if (key === "b") {
      e.preventDefault();
      wrapSelection("**", "bold");
    } else if (key === "i") {
      e.preventDefault();
      wrapSelection("*", "italic");
    } else if (key === "x" && e.shiftKey) {
      e.preventDefault();
      wrapSelection("~~", "text");
    }
  };

  const btnCls =
    "text-fg-muted hover:bg-surface hover:text-fg inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded transition-colors";

  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2">
        {label ? (
          <span className="text-fg-subtle text-[10px]">{label}</span>
        ) : (
          <span />
        )}
        <div className="border-border/70 bg-bg/80 inline-flex items-center gap-0.5 rounded border p-0.5">
          <button
            type="button"
            onClick={() => wrapSelection("**", "bold")}
            title="Bold (Cmd/Ctrl+B)"
            className={btnCls}
          >
            <Bold className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => wrapSelection("*", "italic")}
            title="Italic (Cmd/Ctrl+I)"
            className={btnCls}
          >
            <Italic className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => wrapSelection("~~", "text")}
            title="Strikethrough (Cmd/Ctrl+Shift+X)"
            className={btnCls}
          >
            <Strikethrough className="h-3 w-3" />
          </button>
          {allowList && (
            <button
              type="button"
              onClick={toggleBulletList}
              title="Toggle bullet list (- item)"
              className={btnCls}
            >
              <List className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      <textarea
        ref={ref}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        className={INPUT_CLS}
      />
    </div>
  );
}
