"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  ChevronDown,
  Code2,
  Filter,
  FolderGit2,
  RotateCcw,
  Search,
  Star,
  X,
} from "lucide-react";
import type { PublicProject } from "@/lib/content";
import { cn } from "@/lib/utils";

type SortMode = "featured" | "recent" | "stars" | "title";

function parseCsv(value: string | null): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function ProjectsWorkspace({
  projects,
}: {
  projects: PublicProject[];
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [selectedCategories, setSelectedCategories] = useState<string[]>(() =>
    parseCsv(searchParams.get("cat"))
  );
  const [selectedStack, setSelectedStack] = useState<string[]>(() =>
    parseCsv(searchParams.get("stack"))
  );
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [sort, setSort] = useState<SortMode>(() => {
    const raw = searchParams.get("sort");
    if (raw === "recent" || raw === "stars" || raw === "title") return raw;
    return "featured";
  });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const project of projects) {
      for (const cat of project.categories) {
        map.set(cat, (map.get(cat) ?? 0) + 1);
      }
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [projects]);

  const stackCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const project of projects) {
      for (const tech of project.stack) {
        map.set(tech, (map.get(tech) ?? 0) + 1);
      }
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 18);
  }, [projects]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedCategories.length > 0) {
      params.set("cat", selectedCategories.join(","));
    }
    if (selectedStack.length > 0) {
      params.set("stack", selectedStack.join(","));
    }
    if (query.trim()) {
      params.set("q", query.trim());
    }
    if (sort !== "featured") {
      params.set("sort", sort);
    }

    const qs = params.toString();
    const target = qs ? `${pathname}?${qs}` : pathname;
    window.history.replaceState(null, "", target);
  }, [pathname, selectedCategories, selectedStack, query, sort]);

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  };

  const toggleStack = (tech: string) => {
    setSelectedStack((prev) =>
      prev.includes(tech) ? prev.filter((item) => item !== tech) : [...prev, tech]
    );
  };

  const resetFilters = () => {
    setSelectedCategories([]);
    setSelectedStack([]);
    setQuery("");
    setSort("featured");
  };

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = projects.filter((project) => {
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.some((cat) => project.categories.includes(cat))
      ) {
        return false;
      }

      if (
        selectedStack.length > 0 &&
        !selectedStack.some((tech) =>
          project.stack.some((s) => s.toLowerCase() === tech.toLowerCase())
        )
      ) {
        return false;
      }

      if (!q) return true;

      return (
        project.title.toLowerCase().includes(q) ||
        (project.titlePrefix?.toLowerCase().includes(q) ?? false) ||
        project.summary.toLowerCase().includes(q) ||
        project.categories.some((c) => c.toLowerCase().includes(q)) ||
        project.stack.some((s) => s.toLowerCase().includes(q))
      );
    });

    const sorted = [...list];
    if (sort === "stars") {
      sorted.sort((a, b) => b.stars - a.stars || a.sortOrder - b.sortOrder);
    } else if (sort === "recent") {
      sorted.sort((a, b) => {
        const tA = a.githubPushedAt ? new Date(a.githubPushedAt).getTime() : 0;
        const tB = b.githubPushedAt ? new Date(b.githubPushedAt).getTime() : 0;
        return tB - tA || a.sortOrder - b.sortOrder;
      });
    } else if (sort === "title") {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      sorted.sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) || a.sortOrder - b.sortOrder
      );
    }
    return sorted;
  }, [projects, selectedCategories, selectedStack, query, sort]);

  const activeFilterCount =
    selectedCategories.length + selectedStack.length + (query.trim() ? 1 : 0);

  return (
    <div className="flex h-full flex-col md:flex-row md:overflow-hidden">
      {/* Filter Sidebar */}
      <aside className="border-border bg-bg/60 w-full shrink-0 border-b md:flex md:w-64 md:flex-col md:overflow-y-auto md:border-r md:border-b-0">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((prev) => !prev)}
          className="border-border flex h-10 w-full cursor-pointer items-center justify-between px-4 text-xs md:pointer-events-none md:border-b"
        >
          <span className="text-fg flex items-center gap-2">
            <Filter className="text-accent h-3.5 w-3.5" />
            <span>filters</span>
            {activeFilterCount > 0 && (
              <span className="bg-accent/20 text-accent rounded-full px-1.5 py-0.5 text-[10px]">
                {activeFilterCount}
              </span>
            )}
          </span>
          <ChevronDown
            className={cn(
              "text-fg-subtle h-4 w-4 transition-transform md:hidden",
              mobileFiltersOpen && "rotate-180"
            )}
          />
        </button>

        <div
          className={cn(
            "space-y-5 p-4 text-xs",
            mobileFiltersOpen ? "block" : "hidden md:block"
          )}
        >
          {/* Search */}
          <div className="space-y-1.5">
            <label htmlFor="project-search" className="text-fg-subtle block text-[11px]">
              search
            </label>
            <div className="border-border bg-surface focus-within:border-blue flex items-center gap-2 rounded-md border px-2.5 py-1.5 transition-colors">
              <Search className="text-fg-subtle h-3.5 w-3.5 shrink-0" />
              <input
                id="project-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="grep projects..."
                className="text-fg placeholder:text-fg-subtle w-full bg-transparent text-xs outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="text-fg-subtle hover:text-fg cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>

          {/* Sort */}
          <div className="space-y-1.5">
            <label htmlFor="project-sort" className="text-fg-subtle block text-[11px]">
              sort_by
            </label>
            <div className="relative">
              <select
                id="project-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortMode)}
                className="border-border bg-surface text-fg focus:border-blue w-full cursor-pointer appearance-none rounded-md border py-1.5 pr-8 pl-2.5 text-xs outline-none transition-colors"
              >
                <option value="featured">featured</option>
                <option value="recent">recently_updated</option>
                <option value="stars">most_stars</option>
                <option value="title">name_az</option>
              </select>
              <ChevronDown className="text-fg-subtle pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2" />
            </div>
          </div>

          {/* Categories */}
          <div className="space-y-2">
            <div className="text-fg-subtle text-[11px]">categories</div>
            <div className="space-y-1.5">
              {categoryCounts.map(([cat, count]) => {
                const checked = selectedCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-left transition-colors",
                      checked
                        ? "bg-hover text-fg"
                        : "text-fg-muted hover:bg-hover/60 hover:text-fg"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={cn(
                          "flex h-3.5 w-3.5 items-center justify-center rounded border text-[10px]",
                          checked
                            ? "border-accent bg-accent/20 text-accent"
                            : "border-border bg-surface"
                        )}
                      >
                        {checked && "✓"}
                      </span>
                      <span>#{cat}</span>
                    </span>
                    <span className="text-fg-subtle text-[11px]">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tech stack */}
          <div className="space-y-2">
            <div className="text-fg-subtle text-[11px]">stack</div>
            <div className="flex flex-wrap gap-1.5">
              {stackCounts.map(([tech, count]) => {
                const active = selectedStack.includes(tech);
                return (
                  <button
                    key={tech}
                    type="button"
                    onClick={() => toggleStack(tech)}
                    className={cn(
                      "cursor-pointer whitespace-nowrap rounded border px-2 py-0.5 text-[11px] transition-colors",
                      active
                        ? "border-blue/70 bg-blue/15 text-fg"
                        : "border-border bg-surface text-fg-muted hover:border-fg-subtle hover:text-fg"
                    )}
                  >
                    {tech} <span className="text-fg-subtle">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="border-border bg-surface text-fg-muted hover:border-fg-subtle hover:text-fg inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md border px-3 py-1.5 text-xs transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              <span>reset_filters</span>
            </button>
          )}
        </div>
      </aside>

      {/* Projects Main Area */}
      <div className="flex min-w-0 flex-1 flex-col md:overflow-hidden">
        {/* Top code-tabs bar */}
        <div className="border-border bg-surface flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b px-4 py-1.5 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {activeFilterCount === 0 ? (
              <span className="text-fg-subtle">./projects</span>
            ) : (
              <>
                {selectedCategories.map((cat) => (
                  <button
                    key={`cat-${cat}`}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className="border-accent/40 bg-accent/10 text-accent inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-0.5 text-[11px]"
                  >
                    #{cat}
                    <X className="h-3 w-3" />
                  </button>
                ))}
                {selectedStack.map((tech) => (
                  <button
                    key={`stack-${tech}`}
                    type="button"
                    onClick={() => toggleStack(tech)}
                    className="border-blue/40 bg-blue/10 text-blue inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-0.5 text-[11px]"
                  >
                    {tech}
                    <X className="h-3 w-3" />
                  </button>
                ))}
                {query.trim() && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="border-border bg-bg text-fg inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-0.5 text-[11px]"
                  >
                    &quot;{query.trim()}&quot;
                    <X className="h-3 w-3" />
                  </button>
                )}
              </>
            )}
          </div>

          <span className="text-fg-subtle text-[11px]">
            {filteredProjects.length} / {projects.length} shown
          </span>
        </div>

        {/* Scrollable cards grid */}
        <div className="flex-1 overflow-y-auto p-5 md:p-6">
          {filteredProjects.length === 0 ? (
            <div className="border-border bg-bg mx-auto mt-10 max-w-md rounded-xl border p-8 text-center text-xs">
              <p className="text-fg">No projects match the current filter.</p>
              <p className="text-fg-muted mt-1.5">
                Try clearing a category or stack chip to see all repositories.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="border-border bg-surface-raised text-fg hover:border-accent/60 mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3.5 py-1.5 text-xs transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>reset_filters</span>
              </button>
            </div>
          ) : (
            <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 xl:grid-cols-2">
              {filteredProjects.map((project, idx) => {
                const displayTitle = project.titlePrefix
                  ? `${project.titlePrefix} ${project.title}`
                  : project.title;

                return (
                  <div key={project.slug} className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="truncate">
                        <span className="text-blue">
                          Project {String(idx + 1).padStart(2, "0")}
                        </span>{" "}
                        <span className="text-fg-subtle">{"//"}</span>{" "}
                        <Link
                          href={`/projects/${project.slug}`}
                          className="text-fg-muted hover:text-fg transition-colors"
                        >
                          {displayTitle}
                        </Link>
                      </div>

                      {project.stars > 0 && (
                        <span className="text-yellow inline-flex shrink-0 items-center gap-1 text-[11px]">
                          <Star className="h-3 w-3" />
                          {project.stars}
                        </span>
                      )}
                    </div>

                    <article className="border-border bg-bg hover:border-fg-subtle/80 flex flex-1 flex-col overflow-hidden rounded-xl border transition-colors">
                      {project.previewImage ? (
                        <Link
                          href={`/projects/${project.slug}`}
                          className="border-border relative block aspect-[16/8] w-full overflow-hidden border-b bg-surface"
                        >
                          <Image
                            src={project.previewImage}
                            alt={displayTitle}
                            fill
                            sizes="(max-width: 1280px) 100vw, 480px"
                            className="object-cover transition-transform duration-300 hover:scale-[1.02]"
                          />
                        </Link>
                      ) : (
                        <Link
                          href={`/projects/${project.slug}`}
                          className="border-border bg-surface-raised/50 flex flex-col justify-between gap-3 border-b p-4 transition-colors hover:bg-surface-raised/80"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="text-fg-subtle inline-flex items-center gap-1.5 truncate">
                              <FolderGit2 className="text-accent h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">
                                {project.githubFullName ?? project.slug}
                              </span>
                            </span>
                            <span className="border-border bg-bg text-fg-muted shrink-0 whitespace-nowrap rounded border px-1.5 py-0.5 text-[10px]">
                              {project.status}
                            </span>
                          </div>
                          <div className="text-fg text-base font-normal">
                            {displayTitle}
                          </div>
                        </Link>
                      )}

                      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap gap-2 text-xs">
                              {project.categories.map((cat) => (
                                <button
                                  key={cat}
                                  type="button"
                                  onClick={() => toggleCategory(cat)}
                                  className="text-blue hover:underline cursor-pointer"
                                >
                                  #{cat}
                                </button>
                              ))}
                            </div>

                            {project.language && (
                              <span className="text-fg-muted inline-flex items-center gap-1.5 text-[11px]">
                                <span
                                  className="h-2 w-2 rounded-full"
                                  style={{
                                    backgroundColor:
                                      project.languageColor ?? "#8b949e",
                                  }}
                                />
                                {project.language}
                              </span>
                            )}
                          </div>

                          <p className="text-fg-muted mt-3 text-xs leading-relaxed">
                            {project.summary}
                          </p>
                        </div>

                        <div className="mt-4 space-y-4">
                          {project.stack.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {project.stack.slice(0, 5).map((tech) => (
                                <button
                                  key={tech}
                                  type="button"
                                  onClick={() => toggleStack(tech)}
                                  className="border-border bg-surface text-fg-subtle hover:border-fg-subtle hover:text-fg cursor-pointer whitespace-nowrap rounded border px-2 py-0.5 text-[11px] transition-colors"
                                >
                                  {tech}
                                </button>
                              ))}
                            </div>
                          )}

                          <div className="border-border/70 flex flex-wrap items-center justify-between gap-2 border-t pt-3.5 text-xs">
                            <Link
                              href={`/projects/${project.slug}`}
                              className="border-border bg-surface-raised text-fg hover:border-accent/60 hover:bg-hover inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 transition-colors"
                            >
                              <span>_details</span>
                            </Link>

                            <div className="flex items-center gap-3">
                              {project.repoUrl && (
                                <a
                                  href={project.repoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-fg-muted hover:text-fg inline-flex items-center gap-1 transition-colors"
                                >
                                  <Code2 className="h-3.5 w-3.5" />
                                  <span>repo</span>
                                </a>
                              )}
                              {project.liveUrl && (
                                <a
                                  href={project.liveUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue hover:text-fg inline-flex items-center gap-1 transition-colors"
                                >
                                  <span>live</span>
                                  <ArrowUpRight className="h-3.5 w-3.5" />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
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
