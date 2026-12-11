"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { RotateCcw, X } from "lucide-react";
import type { PublicProject } from "@/lib/content";
import { ProjectCard } from "./project-card";
import { ProjectsSidebar } from "./projects-sidebar";

export type SortMode = "featured" | "recent" | "stars" | "title";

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
    if (selectedCategories.length > 0) params.set("cat", selectedCategories.join(","));
    if (selectedStack.length > 0) params.set("stack", selectedStack.join(","));
    if (query.trim()) params.set("q", query.trim());
    if (sort !== "featured") params.set("sort", sort);

    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);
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
      <ProjectsSidebar
        open={mobileFiltersOpen}
        onToggleOpen={() => setMobileFiltersOpen((prev) => !prev)}
        query={query}
        onQueryChange={setQuery}
        sort={sort}
        onSortChange={setSort}
        categoryCounts={categoryCounts}
        selectedCategories={selectedCategories}
        onToggleCategory={toggleCategory}
        stackCounts={stackCounts}
        selectedStack={selectedStack}
        onToggleStack={toggleStack}
        activeFilterCount={activeFilterCount}
        onReset={resetFilters}
      />

      <div className="flex min-w-0 flex-1 flex-col md:overflow-hidden">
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
              {filteredProjects.map((project, idx) => (
                <ProjectCard
                  key={project.slug}
                  project={project}
                  index={idx}
                  onToggleCategory={toggleCategory}
                  onToggleStack={toggleStack}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
