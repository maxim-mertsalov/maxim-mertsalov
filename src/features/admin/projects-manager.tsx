"use client";

import { ChangeEvent, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  FileText,
  Plus,
  RefreshCw,
  Save,
  Search,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils";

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

const inputClass =
  "border-border bg-surface text-fg placeholder:text-fg-subtle focus:border-blue w-full rounded-md border px-3 py-2 text-xs outline-none transition-colors";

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
  const [busyId, setBusyId] = useState<number | null>(null);
  const [uploadingId, setUploadingId] = useState<number | "new" | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const [draft, setDraft] = useState({
    title: "",
    slug: "",
    status: "active",
    period: "",
    language: "Rust",
    categoriesText: "systems",
    stackText: "",
    summary: "",
    repoUrl: "",
    liveUrl: "",
    previewImage: "",
  });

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

  const reloadProjects = async () => {
    const res = await fetch("/api/admin/projects");
    if (res.ok) {
      const data = (await res.json()) as { projects: AdminProjectItem[] };
      setItems(data.projects);
    }
  };

  const syncGitHub = async () => {
    setSyncing(true);
    setFeedback(null);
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
        setFeedback({ type: "err", text: payload.error ?? "GitHub sync failed" });
        return;
      }

      await reloadProjects();
      setFeedback({
        type: "ok",
        text: `Synced ${payload.totalFetched ?? 0} repos (${payload.createdCount ?? 0} new drafts, ${payload.updatedCount ?? 0} refreshed).`,
      });
    } catch {
      setFeedback({ type: "err", text: "Network error during GitHub sync." });
    } finally {
      setSyncing(false);
    }
  };

  const uploadCover = async (
    targetId: number | "new",
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingId(targetId);
    setFeedback(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const payload = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !payload.url) {
        setFeedback({ type: "err", text: payload.error ?? "Upload failed" });
        return;
      }

      if (targetId === "new") {
        setDraft((prev) => ({ ...prev, previewImage: payload.url! }));
      } else {
        patchLocal(targetId, { previewImage: payload.url });
      }
      setFeedback({ type: "ok", text: "Image uploaded to Vercel Blob." });
    } catch {
      setFeedback({ type: "err", text: "Upload network error." });
    } finally {
      setUploadingId(null);
      e.target.value = "";
    }
  };

  const patchLocal = (id: number, patch: Partial<AdminProjectItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const saveProject = async (item: AdminProjectItem, closeEditor = false) => {
    setBusyId(item.id);
    setFeedback(null);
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
          resumeBullets: item.resumeBullets,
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
        setFeedback({ type: "err", text: payload.error ?? "Save failed" });
        return;
      }
      if (payload.project) {
        patchLocal(item.id, payload.project);
      }
      if (closeEditor) setEditingId(null);
      setFeedback({ type: "ok", text: `Saved "${item.title}"` });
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
    await saveProject(updated);
  };

  const moveOrder = async (item: AdminProjectItem, delta: -1 | 1) => {
    const idx = items.findIndex((p) => p.id === item.id);
    const target = idx + delta;
    if (idx === -1 || target < 0 || target >= items.length) return;

    const reordered = [...items];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(target, 0, moved);

    const normalized = reordered.map((p, i) => ({ ...p, sortOrder: i }));
    setItems(normalized);

    await Promise.all(
      [normalized[idx], normalized[target]].map((p) =>
        fetch(`/api/admin/projects/${p.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sortOrder: p.sortOrder }),
        })
      )
    );
  };

  const removeProject = async (id: number) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/projects/${id}`, { method: "DELETE" });
      if (res.ok) {
        setItems((prev) => prev.filter((item) => item.id !== id));
      }
    } finally {
      setBusyId(null);
    }
  };

  const createProject = async () => {
    setFeedback(null);
    const slug =
      draft.slug.trim() ||
      draft.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    const res = await fetch("/api/admin/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug,
        title: draft.title.trim(),
        status: draft.status.trim() || "completed",
        period: draft.period.trim() || null,
        language: draft.language.trim() || null,
        categories: draft.categoriesText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        stack: draft.stackText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        summary: draft.summary.trim(),
        repoUrl: draft.repoUrl.trim() || null,
        liveUrl: draft.liveUrl.trim() || null,
        previewImage: draft.previewImage.trim() || null,
        visible: true,
        featured: false,
        sortOrder: items.length,
      }),
    });

    const payload = (await res.json()) as {
      project?: AdminProjectItem;
      error?: string;
    };
    if (!res.ok || !payload.project) {
      setFeedback({ type: "err", text: payload.error ?? "Failed to create project" });
      return;
    }

    setItems((prev) => [...prev, payload.project!]);
    setCreating(false);
    setDraft({
      title: "",
      slug: "",
      status: "active",
      period: "",
      language: "Rust",
      categoriesText: "systems",
      stackText: "",
      summary: "",
      repoUrl: "",
      liveUrl: "",
      previewImage: "",
    });
    setFeedback({ type: "ok", text: `Created "${payload.project.title}"` });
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
            new repos import hidden by default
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

      {feedback && (
        <div
          className={
            feedback.type === "ok"
              ? "border-green/40 bg-green/10 text-green rounded-lg border px-4 py-2.5 text-xs"
              : "border-red/40 bg-red/10 text-red rounded-lg border px-4 py-2.5 text-xs"
          }
        >
          {feedback.text}
        </div>
      )}

      {creating && (
        <div className="border-accent/50 bg-bg space-y-3 rounded-xl border p-5">
          <div className="text-accent text-xs">[new project]</div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              className={inputClass}
              placeholder="Title *"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            />
            <input
              className={inputClass}
              placeholder="slug (auto if empty)"
              value={draft.slug}
              onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
            />
            <input
              className={inputClass}
              placeholder="Status (active / bare-metal / completed)"
              value={draft.status}
              onChange={(e) => setDraft({ ...draft, status: e.target.value })}
            />
            <input
              className={inputClass}
              placeholder="Language (Rust, TypeScript...)"
              value={draft.language}
              onChange={(e) => setDraft({ ...draft, language: e.target.value })}
            />
            <input
              className={inputClass}
              placeholder="Categories (systems, embedded)"
              value={draft.categoriesText}
              onChange={(e) => setDraft({ ...draft, categoriesText: e.target.value })}
            />
            <input
              className={inputClass}
              placeholder="Stack (Rust, Tokio, Redis)"
              value={draft.stackText}
              onChange={(e) => setDraft({ ...draft, stackText: e.target.value })}
            />
            <input
              className={inputClass}
              placeholder="Repo URL"
              value={draft.repoUrl}
              onChange={(e) => setDraft({ ...draft, repoUrl: e.target.value })}
            />
            <input
              className={inputClass}
              placeholder="Live URL"
              value={draft.liveUrl}
              onChange={(e) => setDraft({ ...draft, liveUrl: e.target.value })}
            />
            <div className="flex gap-1.5">
              <input
                className={inputClass}
                placeholder="Cover URL or /projects/..."
                value={draft.previewImage}
                onChange={(e) => setDraft({ ...draft, previewImage: e.target.value })}
              />
              <label className="border-border bg-surface text-fg-muted hover:text-fg flex shrink-0 cursor-pointer items-center justify-center rounded-md border px-2.5 text-xs">
                <Upload className="h-3.5 w-3.5" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploadingId === "new"}
                  onChange={(e) => uploadCover("new", e)}
                />
              </label>
            </div>
          </div>

          <input
            className={inputClass}
            placeholder="Short summary *"
            value={draft.summary}
            onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
          />

          <button
            type="button"
            onClick={createProject}
            className="border-border bg-surface-raised text-fg hover:border-accent/60 inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs"
          >
            <Save className="h-3.5 w-3.5" />
            <span>create project</span>
          </button>
        </div>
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
        {filtered.map((item) => {
          const isEditing = editingId === item.id;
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
                      <span className="inline-flex items-center gap-1.5 text-fg-muted">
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
                    onClick={() => moveOrder(item, -1)}
                    className="border-border text-fg-muted hover:text-fg flex h-7 w-7 cursor-pointer items-center justify-center rounded border"
                    aria-label="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveOrder(item, 1)}
                    className="border-border text-fg-muted hover:text-fg flex h-7 w-7 cursor-pointer items-center justify-center rounded border"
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
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => removeProject(item.id)}
                    className="border-border text-red hover:border-red/60 flex h-7 w-7 cursor-pointer items-center justify-center rounded border"
                    aria-label="Delete project"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {isEditing && (
                <div className="border-border mt-4 space-y-3 border-t pt-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <label className="space-y-1 text-[11px] text-fg-subtle">
                      <span>Title</span>
                      <input
                        className={inputClass}
                        value={item.title}
                        onChange={(e) => patchLocal(item.id, { title: e.target.value })}
                      />
                    </label>
                    <label className="space-y-1 text-[11px] text-fg-subtle">
                      <span>Title Prefix (optional line break)</span>
                      <input
                        className={inputClass}
                        value={item.titlePrefix ?? ""}
                        onChange={(e) =>
                          patchLocal(item.id, { titlePrefix: e.target.value || null })
                        }
                      />
                    </label>
                    <label className="space-y-1 text-[11px] text-fg-subtle">
                      <span>Slug</span>
                      <input
                        className={inputClass}
                        value={item.slug}
                        onChange={(e) => patchLocal(item.id, { slug: e.target.value })}
                      />
                    </label>
                    <label className="space-y-1 text-[11px] text-fg-subtle">
                      <span>Status</span>
                      <input
                        className={inputClass}
                        value={item.status}
                        onChange={(e) => patchLocal(item.id, { status: e.target.value })}
                      />
                    </label>
                    <label className="space-y-1 text-[11px] text-fg-subtle">
                      <span>Period (used in Resume)</span>
                      <input
                        className={inputClass}
                        value={item.period ?? ""}
                        onChange={(e) =>
                          patchLocal(item.id, { period: e.target.value || null })
                        }
                      />
                    </label>
                    <label className="space-y-1 text-[11px] text-fg-subtle">
                      <span>Primary Language</span>
                      <input
                        className={inputClass}
                        value={item.language ?? ""}
                        onChange={(e) =>
                          patchLocal(item.id, { language: e.target.value || null })
                        }
                      />
                    </label>
                    <label className="space-y-1 text-[11px] text-fg-subtle">
                      <span>Categories (comma separated)</span>
                      <input
                        className={inputClass}
                        value={item.categories.join(", ")}
                        onChange={(e) =>
                          patchLocal(item.id, {
                            categories: e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                      />
                    </label>
                    <label className="space-y-1 text-[11px] text-fg-subtle sm:col-span-2">
                      <span>Tech Stack (comma separated)</span>
                      <input
                        className={inputClass}
                        value={item.stack.join(", ")}
                        onChange={(e) =>
                          patchLocal(item.id, {
                            stack: e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                      />
                    </label>
                    <label className="space-y-1 text-[11px] text-fg-subtle">
                      <span>Repo URL</span>
                      <input
                        className={inputClass}
                        value={item.repoUrl ?? ""}
                        onChange={(e) =>
                          patchLocal(item.id, { repoUrl: e.target.value || null })
                        }
                      />
                    </label>
                    <label className="space-y-1 text-[11px] text-fg-subtle">
                      <span>Live URL</span>
                      <input
                        className={inputClass}
                        value={item.liveUrl ?? ""}
                        onChange={(e) =>
                          patchLocal(item.id, { liveUrl: e.target.value || null })
                        }
                      />
                    </label>
                    <div className="space-y-1 text-[11px] text-fg-subtle">
                      <span>Cover Image (URL or upload)</span>
                      <div className="flex gap-1.5">
                        <input
                          className={inputClass}
                          value={item.previewImage ?? ""}
                          onChange={(e) =>
                            patchLocal(item.id, {
                              previewImage: e.target.value || null,
                            })
                          }
                        />
                        <label
                          className="border-border bg-surface text-fg-muted hover:text-fg flex shrink-0 cursor-pointer items-center justify-center rounded-md border px-2.5 text-xs"
                          title="Upload cover to Vercel Blob"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={uploadingId === item.id}
                            onChange={(e) => uploadCover(item.id, e)}
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <label className="block space-y-1 text-[11px] text-fg-subtle">
                    <span>Summary</span>
                    <textarea
                      rows={2}
                      className={inputClass}
                      value={item.summary}
                      onChange={(e) => patchLocal(item.id, { summary: e.target.value })}
                    />
                  </label>

                  <div className="space-y-1 text-[11px] text-fg-subtle">
                    <div className="flex items-center justify-between">
                      <span>Detailed Writeup / README override (Markdown)</span>
                      {item.readmeRaw && (
                        <button
                          type="button"
                          onClick={() => patchLocal(item.id, { content: item.readmeRaw })}
                          className="text-blue hover:underline inline-flex cursor-pointer items-center gap-1"
                        >
                          <FileText className="h-3 w-3" />
                          copy from synced README
                        </button>
                      )}
                    </div>
                    <textarea
                      rows={5}
                      className={inputClass}
                      value={item.content ?? ""}
                      placeholder="Optional custom markdown; if blank, detail page falls back to synced GitHub README."
                      onChange={(e) =>
                        patchLocal(item.id, { content: e.target.value || null })
                      }
                    />
                  </div>

                  <label className="block space-y-1 text-[11px] text-fg-subtle">
                    <span>Resume Bullets (one per line, used in CV editor)</span>
                    <textarea
                      rows={3}
                      className={inputClass}
                      value={item.resumeBullets.join("\n")}
                      onChange={(e) =>
                        patchLocal(item.id, {
                          resumeBullets: e.target.value
                            .split("\n")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                  </label>

                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => saveProject(item, true)}
                    className="border-accent/60 bg-accent/15 text-fg hover:bg-accent/25 inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3.5 py-1.5 text-xs disabled:opacity-50"
                  >
                    <Save className="text-accent h-3.5 w-3.5" />
                    <span>{busyId === item.id ? "saving..." : "save project"}</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
