"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Plus,
  Trash2,
} from "lucide-react";

export const INPUT_CLS =
  "border-border bg-bg text-fg placeholder:text-fg-subtle focus:border-blue w-full rounded-md border px-2.5 py-1.5 text-xs focus:outline-none";

export function moveItem<T>(arr: T[], idx: number, dir: -1 | 1): T[] {
  const target = idx + dir;
  if (target < 0 || target >= arr.length) return arr;
  const copy = [...arr];
  [copy[idx], copy[target]] = [copy[target], copy[idx]];
  return copy;
}

export function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function AddButton({
  label = "add",
  onClick,
}: {
  label?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-blue inline-flex cursor-pointer items-center gap-1 text-[11px] hover:underline"
    >
      <Plus className="h-3 w-3" />
      {label}
    </button>
  );
}

export function ItemOrderActions({
  index,
  total,
  onMove,
  onDelete,
}: {
  index: number;
  total: number;
  onMove: (dir: -1 | 1) => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <button
        type="button"
        onClick={() => onMove(-1)}
        disabled={index === 0}
        className="text-fg-subtle hover:text-fg cursor-pointer p-1 disabled:opacity-30"
        title="Move up"
      >
        <ArrowUp className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={() => onMove(1)}
        disabled={index === total - 1}
        className="text-fg-subtle hover:text-fg cursor-pointer p-1 disabled:opacity-30"
        title="Move down"
      >
        <ArrowDown className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        className="text-fg-subtle hover:text-red cursor-pointer p-1"
        title="Remove"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function SectionCard({
  title,
  count,
  defaultOpen = false,
  action,
  children,
}: {
  title: string;
  count?: number;
  defaultOpen?: boolean;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-border bg-bg/60 rounded-xl border">
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="text-fg flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left text-xs"
        >
          {open ? (
            <ChevronDown className="text-fg-subtle h-3.5 w-3.5 shrink-0" />
          ) : (
            <ChevronRight className="text-fg-subtle h-3.5 w-3.5 shrink-0" />
          )}
          <span>{title}</span>
          {count !== undefined && (
            <span className="text-fg-subtle text-[10px]">({count})</span>
          )}
        </button>
        {action}
      </div>
      {open && (
        <div className="border-border/70 space-y-3 border-t p-3.5">{children}</div>
      )}
    </div>
  );
}
