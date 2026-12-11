"use client";

import { useState } from "react";
import { Check, ChevronRight, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

function JsonNode({
  label,
  value,
  depth = 0,
}: {
  label?: string;
  value: JsonValue;
  depth?: number;
}) {
  const [open, setOpen] = useState(depth < 2);
  const [copied, setCopied] = useState(false);

  const copyLeaf = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  if (Array.isArray(value)) {
    return (
      <div className="space-y-1">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="hover:bg-hover/60 flex w-full cursor-pointer items-center gap-1.5 rounded px-1.5 py-1 text-left"
        >
          <ChevronRight
            className={cn(
              "text-fg-subtle h-3 w-3 shrink-0 transition-transform",
              open && "rotate-90"
            )}
          />
          {label && <span className="text-blue">{label}</span>}
          <span className="text-fg-subtle text-[10px]">[{value.length}]</span>
        </button>

        {open && (
          <div className="border-border/70 ml-3 space-y-1 border-l pl-2.5">
            {value.map((item, idx) => (
              <JsonNode key={idx} label={String(idx)} value={item} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    );
  }

  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value);
    return (
      <div className="space-y-1">
        {label !== undefined ? (
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="hover:bg-hover/60 flex w-full cursor-pointer items-center gap-1.5 rounded px-1.5 py-1 text-left"
          >
            <ChevronRight
              className={cn(
                "text-fg-subtle h-3 w-3 shrink-0 transition-transform",
                open && "rotate-90"
              )}
            />
            <span className="text-blue">{label}</span>
            <span className="text-fg-subtle text-[10px]">{`{${entries.length}}`}</span>
          </button>
        ) : null}

        {(open || label === undefined) && (
          <div
            className={cn(
              "space-y-1",
              label !== undefined && "border-border/70 ml-3 border-l pl-2.5"
            )}
          >
            {entries.map(([k, v]) => (
              <JsonNode key={k} label={k} value={v} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    );
  }

  const display =
    typeof value === "string"
      ? value
      : value === null
        ? "null"
        : String(value);

  return (
    <div className="group hover:bg-hover/40 flex items-start justify-between gap-2 rounded px-1.5 py-1">
      <div className="min-w-0 flex-1 break-words">
        {label !== undefined && (
          <>
            <span className="text-fg-muted">{label}</span>
            <span className="text-fg-subtle mx-1.5">:</span>
          </>
        )}
        <span
          className={cn(
            typeof value === "string" && "text-accent",
            typeof value === "number" && "text-green",
            typeof value === "boolean" && "text-purple",
            value === null && "text-fg-subtle"
          )}
        >
          {typeof value === "string" ? `"${display}"` : display}
        </span>
      </div>

      <button
        type="button"
        onClick={() => copyLeaf(display)}
        className="text-fg-subtle hover:text-fg shrink-0 cursor-pointer opacity-0 transition-opacity group-hover:opacity-100"
        title="Copy value"
      >
        {copied ? (
          <Check className="text-green h-3 w-3" />
        ) : (
          <Copy className="h-3 w-3" />
        )}
      </button>
    </div>
  );
}

export function JsonInspector({ content }: { content: string }) {
  let parsed: JsonValue | null = null;
  let error: string | null = null;

  try {
    parsed = JSON.parse(content) as JsonValue;
  } catch (err) {
    error = (err as Error).message;
  }

  if (error || parsed === null) {
    return (
      <div className="border-red/40 bg-red/10 text-red rounded-xl border p-4 text-xs">
        Invalid JSON: {error ?? "empty document"}
      </div>
    );
  }

  return (
    <div className="border-border bg-bg rounded-xl border p-4 text-xs">
      <div className="border-border/70 text-fg-subtle mb-3 flex items-center justify-between border-b pb-2 text-[11px]">
        <span>json inspector</span>
        <span>click keys to collapse</span>
      </div>
      <JsonNode value={parsed} />
    </div>
  );
}
