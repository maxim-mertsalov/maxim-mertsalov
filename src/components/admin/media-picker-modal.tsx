"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Images,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface BlobItem {
  url: string;
  pathname: string;
  size: number;
  uploadedAt: string;
}

type FolderFilter = "all" | "resume" | "projects";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb < 10 ? 1 : 0)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function shortName(pathname: string): string {
  const base = pathname.split("/").pop() ?? pathname;
  return base.replace(/^\d{10,}-/, "");
}

export function MediaPickerModal({
  folder = "projects",
  currentUrl,
  onClose,
  onSelect,
  onDeleted,
}: {
  folder?: "projects" | "resume";
  currentUrl?: string;
  onClose: () => void;
  onSelect: (url: string) => void;
  onDeleted?: (url: string) => void;
}) {
  const [filter, setFilter] = useState<FolderFilter>("all");
  const [blobs, setBlobs] = useState<BlobItem[]>([]);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteUrl, setConfirmDeleteUrl] = useState<string | null>(null);
  const [deletingUrl, setDeletingUrl] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const prefix = filter === "all" ? "" : `${filter}/`;
    const query = prefix ? `?prefix=${encodeURIComponent(prefix)}` : "";

    fetch(`/api/admin/media${query}`)
      .then(async (res) => {
        const data = (await res.json()) as {
          configured?: boolean;
          blobs?: BlobItem[];
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok) {
          setError(data.error ?? "Failed to load media");
          return;
        }
        setConfigured(data.configured ?? true);
        setBlobs(data.blobs ?? []);
        setError(null);
      })
      .catch(() => {
        if (!cancelled) setError("Network error while loading media");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [filter, reloadNonce]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const refresh = (nextFilter?: FolderFilter) => {
    setLoading(true);
    setConfirmDeleteUrl(null);
    if (nextFilter !== undefined) {
      setFilter(nextFilter);
    } else {
      setReloadNonce((n) => n + 1);
    }
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", folder);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error ?? "Upload failed");
        return;
      }
      onSelect(data.url);
      onClose();
    } catch {
      setError("Upload request failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (url: string) => {
    setDeletingUrl(url);
    setError(null);
    try {
      const res = await fetch("/api/admin/media", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Delete failed");
        return;
      }
      setBlobs((prev) => prev.filter((b) => b.url !== url));
      setConfirmDeleteUrl(null);
      onDeleted?.(url);
    } catch {
      setError("Delete request failed");
    } finally {
      setDeletingUrl(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="border-border bg-bg flex max-h-[82vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-border flex items-center justify-between gap-3 border-b px-4 py-3">
          <div className="flex items-center gap-2 text-xs">
            <Images className="text-accent h-4 w-4" />
            <span className="text-fg">media_library</span>
            <span className="text-fg-subtle text-[11px]">
              ({blobs.length})
            </span>
          </div>

          <div className="flex items-center gap-2">
            <label className="border-accent/60 bg-accent/15 text-fg hover:bg-accent/25 inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] transition-colors">
              <Upload className="h-3 w-3" />
              <span>{uploading ? "uploading..." : "upload new"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/avif"
                className="hidden"
                disabled={uploading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleUpload(file);
                  e.target.value = "";
                }}
              />
            </label>
            <button
              type="button"
              onClick={() => refresh()}
              title="Refresh"
              className="border-border bg-surface text-fg-muted hover:text-fg cursor-pointer rounded-md border p-1.5"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="text-fg-subtle hover:text-fg cursor-pointer p-1"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="border-border/70 flex items-center justify-between gap-2 border-b px-4 py-2 text-[11px]">
          <div className="flex items-center gap-1">
            {(["all", "resume", "projects"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => refresh(tab)}
                className={cn(
                  "cursor-pointer rounded px-2 py-0.5 transition-colors",
                  filter === tab
                    ? "bg-surface-raised text-fg"
                    : "text-fg-subtle hover:text-fg"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
          <span className="text-fg-subtle text-[10px]">
            uploads go to {folder}/
          </span>
        </div>

        {error && (
          <div className="border-red/40 bg-red/10 text-red border-b px-4 py-2 text-[11px]">
            {error}
          </div>
        )}

        <div className="min-h-[240px] flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="text-fg-subtle flex h-48 items-center justify-center gap-2 text-xs">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>loading blobs...</span>
            </div>
          ) : !configured ? (
            <div className="text-fg-subtle flex h-48 flex-col items-center justify-center gap-1 text-center text-xs">
              <span>BLOB_READ_WRITE_TOKEN is not configured in this environment.</span>
              <span className="text-[11px]">
                Add the token in .env or paste an image URL directly.
              </span>
            </div>
          ) : blobs.length === 0 ? (
            <div className="text-fg-subtle flex h-48 flex-col items-center justify-center gap-1 text-center text-xs">
              <span>No uploaded images found.</span>
              <span className="text-[11px]">
                Use &ldquo;upload new&rdquo; above to add your first image.
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {blobs.map((blob) => {
                const isSelected = currentUrl === blob.url;
                const isConfirming = confirmDeleteUrl === blob.url;
                const isDeleting = deletingUrl === blob.url;
                const folderTag = blob.pathname.includes("/")
                  ? blob.pathname.split("/")[0]
                  : "";

                return (
                  <div
                    key={blob.url}
                    className={cn(
                      "group border-border bg-surface/60 flex flex-col overflow-hidden rounded-lg border transition-colors",
                      isSelected ? "border-accent ring-accent/40 ring-1" : "hover:border-fg-subtle"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(blob.url);
                        onClose();
                      }}
                      className="bg-bg/80 relative aspect-square w-full cursor-pointer overflow-hidden"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={blob.url}
                        alt={shortName(blob.pathname)}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                      {isSelected && (
                        <span className="bg-accent text-bg absolute top-1.5 right-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full shadow">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                      {folderTag && (
                        <span className="bg-bg/80 text-fg-muted absolute bottom-1.5 left-1.5 rounded px-1.5 py-0.5 text-[9px]">
                          {folderTag}
                        </span>
                      )}
                    </button>

                    <div className="flex items-center justify-between gap-1.5 px-2 py-1.5">
                      <div className="min-w-0">
                        <div
                          className="text-fg truncate text-[10px]"
                          title={shortName(blob.pathname)}
                        >
                          {shortName(blob.pathname)}
                        </div>
                        <div className="text-fg-subtle text-[9px]">
                          {formatBytes(blob.size)}
                        </div>
                      </div>

                      {isConfirming ? (
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => void handleDelete(blob.url)}
                            className="border-red/60 bg-red/20 text-red cursor-pointer rounded border px-1.5 py-0.5 text-[10px] disabled:opacity-50"
                          >
                            {isDeleting ? "..." : "del"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteUrl(null)}
                            className="text-fg-subtle hover:text-fg cursor-pointer text-[10px]"
                          >
                            no
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteUrl(blob.url)}
                          title="Delete from Vercel Blob"
                          className="text-fg-subtle hover:text-red shrink-0 cursor-pointer rounded p-1 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
