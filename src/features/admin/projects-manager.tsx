"use client";

import { useCallback, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import {
  AdminStatusToast,
  type ToastState,
} from "@components/admin/status-toast";
import { cn } from "@/lib/utils";
import {
  ProjectCreateForm,
  type NewProjectPayload,
} from "./project-create-form";
import { ProjectEditPanel } from "./project-edit-panel";

export type AdminProjectItem = {
  id: number;
  slug: string;
  githubFullName: string | null;
  title: string;
  titlePrefix: string | null;
  summary: string;
  content: string | null;
  categories: string[];
  stack: string[];
  language: string | null;
  languageColor: string | null;
  status: string;
  period: string | null;
  repoUrl: string | null;
  liveUrl: string | null;
  previewImage: string | null;
  stars: number;
  forks: number;
  readmeRaw: string | null;
  resumeBullets: string[];
  visible: boolean;
  featured: boolean;
  sortOrder: number;
};

type FilterTab = "all" | "visible" | "hidden" | "featured";

export function ProjectsManager({
  initialProjects,
  defaultOrgs,
}: {
  initialProjects: AdminProjectItem[];
  defaultOrgs: string[];
}) {
  const [items, setItems] = useState(initialProjects);
  const [tab, setTab] = useState<FilterTab>("all");
  const [query, setQuery] = useState("");
  const [orgsInput, setOrgsInput] = useState(defaultOrgs.join(", "));
  const [syncing, setSyncing] = useState(false);
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState<ToastState>({ status: "idle" });

  const clearToast = useCallback(() => setToast({ status: "idle" }), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (tab === "visible" && !item.visible) return false;
      if (tab === "hidden" && item.visible) return false;
      if (tab === "featured" && !item.featured) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        (item.githubFullName?.toLowerCase().includes(q) ?? false) ||
        item.stack.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [items, tab, query]);

  const patchLocal = (id: number, patch: Partial<AdminProjectItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const reloadProjects = async () => {
    const res = await fetch("/api/admin/projects");
    if (res.ok) {
      const data = (await res.json()) as { projects: AdminProjectItem[] };
      setItems(data.projects);
    }
  };

  const syncGitHub = async () => {
    setSyncing(true);
    setToast({ status: "saving", text: "Syncing GitHub repositories..." });
    try {
      const orgs = orgsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/admin/projects/sync-github", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orgs }),
      });

      const payload = (await res.json()) as {
        error?: string;
        totalFetched?: number;
        createdCount?: number;
        updatedCount?: number;
      };

      if (!res.ok) {
        setToast({
          status: "error",
          text: payload.error ?? "GitHub sync failed",
        });
        return;
      }

      await reloadProjects();
      setToast({
        status: "saved",
        text: `Synced ${payload.totalFetched ?? 0} repos (${payload.createdCount ?? 0} new, ${payload.updatedCount ?? 0} updated)`,
      });
    } catch {
      setToast({ status: "error", text: "Network error during GitHub sync." });
    } finally {
      setSyncing(false);
    }
  };

  const uploadFile = async (file: File): Promise<string | null> => {
    setUploading(true);
    setToast({ status: "saving", text: "Uploading cover image..." });
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const payload = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !payload.url) {
        setToast({ status: "error", text: payload.error ?? "Upload failed" });
        return null;
      }
      setToast({ status: "saved", text: "Cover uploaded to Vercel Blob" });
      return payload.url;
    } catch {
      setToast({ status: "error", text: "Upload network error." });
      return null;
    } finally {
      setUploading(false);
    }
  };

  const saveProject = async (
    item: AdminProjectItem,
    closeEditor = false,
    savingLabel = `Saving "${item.title}"...`
  ) => {
    setBusyId(item.id);
    setToast({ status: "saving", text: savingLabel });
    try {
      const res = await fetch(`/api/admin/projects/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: item.slug,
          title: item.title,
          titlePrefix: item.titlePrefix,
          summary: item.summary,
          content: item.content,
          categories: item.categories,
          stack: item.stack,
          language: item.language,
          status: item.status,
          period: item.period,
          repoUrl: item.repoUrl,
          liveUrl: item.liveUrl,
          previewImage: item.previewImage,
          resumeBullets: item.resumeBullets
            .map((s) => s.trim())
            .filter(Boolean),
          visible: item.visible,
          featured: item.featured,
          sortOrder: item.sortOrder,
        }),
      });

      const payload = (await res.json()) as {
        project?: AdminProjectItem;
        error?: string;
      };
      if (!res.ok) {
        setToast({ status: "error", text: payload.error ?? "Save failed" });
        return;
      }
      if (payload.project) {
        patchLocal(item.id, payload.project);
      }
      if (closeEditor) setEditingId(null);
      setToast({ status: "saved", text: `Saved "${item.title}"` });
    } catch {
      setToast({ status: "error", text: "Network error while saving." });
    } finally {
      setBusyId(null);
    }
  };

  const toggleFlag = async (
    item: AdminProjectItem,
    field: "visible" | "featured"
  ) => {
    const updated = { ...item, [field]: !item[field] };
    patchLocal(item.id, { [field]: updated[field] });
    const label =
      field === "visible"
        ? updated.visible
          ? `Publishing "${item.title}"...`
          : `Hiding "${item.title}"...`
        : updated.featured
          ? `Pinning "${item.title}"...`
          : `Unpinning "${item.title}"...`;
    await saveProject(updated, false, label);
  };

  const moveOrder = async (filteredIdx: number, delta: -1 | 1) => {
    const targetFilteredIdx = filteredIdx + delta;
    if (targetFilteredIdx < 0 || targetFilteredIdx >= filtered.length) return;

    const current = filtered[filteredIdx];
    const neighbor = filtered[targetFilteredIdx];

    const fullIdxA = items.findIndex((p) => p.id === current.id);
    const fullIdxB = items.findIndex((p) => p.id === neighbor.id);
    if (fullIdxA === -1 || fullIdxB === -1) return;

    const next = [...items];
    [next[fullIdxA], next[fullIdxB]] = [next[fullIdxB], next[fullIdxA]];
    const normalized = next.map((p, idx) => ({ ...p, sortOrder: idx }));
    setItems(normalized);

    const updatedA = normalized[fullIdxA];
    const updatedB = normalized[fullIdxB];

    setToast({ status: "saving", text: "Saving project order..." });
    try {
      const results = await Promise.all(
        [updatedA, updatedB].map((p) =>
          fetch(`/api/admin/projects/${p.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sortOrder: p.sortOrder }),
          })
        )
      );
      if (results.every((r) => r.ok)) {
        setToast({ status: "saved", text: "Project order saved" });
      } else {
        setToast({ status: "error", text: "Failed to persist new order" });
      }
    } catch {
      setToast({ status: "error", text: "Network error while reordering." });
    }
  };

  const removeProject = async (item: AdminProjectItem) => {
    setBusyId(item.id);
    setConfirmDeleteId(null);
    setToast({ status: "saving", text: `Deleting "${item.title}"...` });
    try {
      const res = await fetch(`/api/admin/projects/${item.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setToast({ status: "error", text: "Failed to delete project" });
        return;
      }
      setItems((prev) => prev.filter((p) => p.id !== item.id));
      setToast({ status: "saved", text: `Deleted "${item.title}"` });
    } catch {
      setToast({ status: "error", text: "Network error while deleting." });
    } finally {
      setBusyId(null);
    }
  };

  const createProject = async (payload: NewProjectPayload): Promise<boolean> => {
    setToast({ status: "saving", text: `Creating "${payload.title}"...` });
    try {
      const res = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          visible: true,
          featured: false,
          sortOrder: items.length,
        }),
      });
      const data = (await res.json()) as {
        project?: AdminProjectItem;
        error?: string;
      };
      if (!res.ok || !data.project) {
        setToast({
          status: "error",
          text: data.error ?? "Failed to create project",
        });
        return false;
      }
      setItems((prev) => [...prev, data.project!]);
      setCreating(false);
      setToast({ status: "saved", text: `Created "${data.project.title}"` });
      return true;
    } catch {
      setToast({ status: "error", text: "Network error while creating." });
      return false;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-fg text-2xl font-normal">Projects &amp; GitHub Sync</h1>
          <p className="text-fg-muted mt-1 text-xs">
            Sync repositories from GitHub without overwriting your manual titles, covers, or resume bullets.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreating((prev) => !prev)}
          className="border-accent/60 bg-accent/15 text-fg hover:bg-accent/25 inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs transition-colors"
        >
          <Plus className="text-accent h-3.5 w-3.5" />
          <span>{creating ? "cancel" : "new project"}</span>
        </button>
      </div>

      {/* GitHub Sync bar */}
      <div className="border-border bg-bg flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4">
        <div className="flex flex-1 flex-wrap items-center gap-2 text-xs">
          <span className="text-fg-muted shrink-0">GitHub orgs:</span>
          <input
            className="border-border bg-surface text-fg focus:border-blue w-48 rounded-md border px-2.5 py-1.5 text-xs outline-none"
            value={orgsInput}
            onChange={(e) => setOrgsInput(e.target.value)}
            placeholder="genubar, ..."
          />
          <span className="text-fg-subtle text-[11px]">
            personal repos always sync · new repos import hidden
          </span>
        </div>

        <button
          type="button"
          disabled={syncing}
          onClick={syncGitHub}
          className="border-border bg-surface-raised text-fg hover:border-blue/70 inline-flex cursor-pointer items-center gap-2 rounded-md border px-3.5 py-1.5 text-xs transition-colors disabled:opacity-50"
        >
          <RefreshCw className={cn("text-blue h-3.5 w-3.5", syncing && "animate-spin")} />
          <span>{syncing ? "syncing..." : "sync GitHub"}</span>
        </button>
      </div>

      {creating && (
        <ProjectCreateForm
          uploading={uploading}
          onUploadFile={uploadFile}
          onCreate={createProject}
        />
      )}

      {/* Filter & search bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 text-xs">
          {(
            [
              ["all", `all (${items.length})`],
              ["visible", `visible (${items.filter((i) => i.visible).length})`],
              ["hidden", `hidden (${items.filter((i) => !i.visible).length})`],
              ["featured", `featured (${items.filter((i) => i.featured).length})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={cn(
                "cursor-pointer rounded-md border px-2.5 py-1 transition-colors",
                tab === key
                  ? "border-accent/60 bg-hover text-fg"
                  : "border-border bg-bg text-fg-muted hover:text-fg"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="border-border bg-bg flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs">
          <Search className="text-fg-subtle h-3.5 w-3.5" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="filter projects..."
            className="text-fg placeholder:text-fg-subtle w-44 bg-transparent outline-none"
          />
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((item, filteredIdx) => {
          const isEditing = editingId === item.id;
          const confirmingDelete = confirmDeleteId === item.id;
          return (
            <div
              key={item.id}
              className={cn(
                "rounded-xl border p-4 transition-colors",
                item.visible
                  ? "border-border bg-bg"
                  : "border-border/50 bg-bg/40 opacity-75"
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {item.language && (
                      <span className="text-fg-muted inline-flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: item.languageColor ?? "#8b949e" }}
                        />
                        {item.language}
                      </span>
                    )}
                    <span className="border-border bg-surface text-fg-subtle rounded border px-1.5 py-0.5 text-[10px]">
                      {item.status}
                    </span>
                    {item.githubFullName && (
                      <span className="text-fg-subtle truncate text-[11px]">
                        {item.githubFullName}
                      </span>
                    )}
                    {item.stars > 0 && (
                      <span className="text-yellow text-[11px]">★ {item.stars}</span>
                    )}
                  </div>
                  <div className="text-fg mt-1 text-sm">
                    {item.titlePrefix ? `${item.titlePrefix} ${item.title}` : item.title}
                  </div>
                  <p className="text-fg-muted mt-0.5 line-clamp-1 text-xs">
                    {item.summary}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={filteredIdx === 0}
                    onClick={() => moveOrder(filteredIdx, -1)}
                    className="border-border text-fg-muted hover:text-fg flex h-7 w-7 cursor-pointer items-center justify-center rounded border disabled:opacity-30"
                    aria-label="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={filteredIdx === filtered.length - 1}
                    onClick={() => moveOrder(filteredIdx, 1)}
                    className="border-border text-fg-muted hover:text-fg flex h-7 w-7 cursor-pointer items-center justify-center rounded border disabled:opacity-30"
                    aria-label="Move down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFlag(item, "featured")}
                    className={cn(
                      "border-border flex h-7 w-7 cursor-pointer items-center justify-center rounded border",
                      item.featured
                        ? "border-yellow/50 bg-yellow/10 text-yellow"
                        : "text-fg-subtle hover:text-fg"
                    )}
                    title={item.featured ? "Featured on home" : "Mark as featured"}
                  >
                    <Star className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFlag(item, "visible")}
                    className={cn(
                      "border-border flex h-7 w-7 cursor-pointer items-center justify-center rounded border",
                      item.visible ? "text-green" : "text-fg-subtle"
                    )}
                    title={item.visible ? "Visible on site" : "Hidden draft"}
                  >
                    {item.visible ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(isEditing ? null : item.id)}
                    className="border-border bg-surface text-fg-muted hover:text-fg cursor-pointer rounded border px-2.5 py-1 text-xs"
                  >
                    {isEditing ? "close" : "edit"}
                  </button>

                  {confirmingDelete ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => removeProject(item)}
                        className="border-red/60 bg-red/15 text-red hover:bg-red/25 cursor-pointer rounded border px-2 py-1 text-xs"
                      >
                        confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="border-border text-fg-muted hover:text-fg cursor-pointer rounded border px-2 py-1 text-xs"
                      >
                        cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="border-border text-red hover:border-red/60 flex h-7 w-7 cursor-pointer items-center justify-center rounded border"
                      aria-label="Delete project"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {isEditing && (
                <ProjectEditPanel
                  item={item}
                  saving={busyId === item.id}
                  uploading={uploading}
                  onChange={(patch) => patchLocal(item.id, patch)}
                  onUploadFile={uploadFile}
                  onSave={() => saveProject(item, true)}
                />
              )}
            </div>
          );
        })}
      </div>

      <AdminStatusToast state={toast} onClear={clearToast} />
    </div>
  );
}
