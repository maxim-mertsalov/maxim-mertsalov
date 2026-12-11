"use client";

import { useEffect } from "react";
import { AlertCircle, Check, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastState =
  | { status: "idle" }
  | { status: "saving"; text: string }
  | { status: "saved"; text: string }
  | { status: "error"; text: string };

export function AdminStatusToast({
  state,
  onClear,
}: {
  state: ToastState;
  onClear: () => void;
}) {
  useEffect(() => {
    if (state.status !== "saved") return;
    const timer = window.setTimeout(onClear, 2800);
    return () => window.clearTimeout(timer);
  }, [state, onClear]);

  if (state.status === "idle") return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "fixed right-5 bottom-5 z-50 flex max-w-sm items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs shadow-2xl backdrop-blur-md",
        state.status === "saving" &&
          "border-blue/50 bg-bg/95 text-fg",
        state.status === "saved" &&
          "border-green/50 bg-bg/95 text-green",
        state.status === "error" &&
          "border-red/50 bg-bg/95 text-red"
      )}
    >
      {state.status === "saving" && (
        <Loader2 className="text-blue h-3.5 w-3.5 shrink-0 animate-spin" />
      )}
      {state.status === "saved" && (
        <Check className="text-green h-3.5 w-3.5 shrink-0" />
      )}
      {state.status === "error" && (
        <AlertCircle className="text-red h-3.5 w-3.5 shrink-0" />
      )}
      <span className="leading-snug">{state.text}</span>
      {state.status !== "saving" && (
        <button
          type="button"
          onClick={onClear}
          className="text-fg-subtle hover:text-fg ml-1 cursor-pointer"
          aria-label="Dismiss status"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
