"use client";

import { ChevronDown, Filter, RotateCcw, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SortMode } from "./projects-workspace";

export function ProjectsSidebar({
  open,
  onToggleOpen,
  query,
  onQueryChange,
  sort,
  onSortChange,
  categoryCounts,
  selectedCategories,
  onToggleCategory,
  stackCounts,
  selectedStack,
  onToggleStack,
  activeFilterCount,
  onReset,
}: {
  open: boolean;
  onToggleOpen: () => void;
  query: string;
  onQueryChange: (val: string) => void;
  sort: SortMode;
  onSortChange: (val: SortMode) => void;
  categoryCounts: [string, number][];
  selectedCategories: string[];
  onToggleCategory: (cat: string) => void;
  stackCounts: [string, number][];
  selectedStack: string[];
  onToggleStack: (tech: string) => void;
  activeFilterCount: number;
  onReset: () => void;
}) {
  return (
    <aside className="border-border bg-bg/60 w-full shrink-0 border-b md:flex md:w-64 md:flex-col md:overflow-y-auto md:border-r md:border-b-0">
      <button
        type="button"
        onClick={onToggleOpen}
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
            open && "rotate-180"
          )}
        />
      </button>

      <div className={cn("space-y-5 p-4 text-xs", open ? "block" : "hidden md:block")}>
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
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="grep projects..."
              className="text-fg placeholder:text-fg-subtle w-full bg-transparent text-xs outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                className="text-fg-subtle hover:text-fg cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="project-sort" className="text-fg-subtle block text-[11px]">
            sort_by
          </label>
          <div className="relative">
            <select
              id="project-sort"
              value={sort}
              onChange={(e) => onSortChange(e.target.value as SortMode)}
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

        <div className="space-y-2">
          <div className="text-fg-subtle text-[11px]">categories</div>
          <div className="space-y-1.5">
            {categoryCounts.map(([cat, count]) => {
              const checked = selectedCategories.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onToggleCategory(cat)}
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

        <div className="space-y-2">
          <div className="text-fg-subtle text-[11px]">stack</div>
          <div className="flex flex-wrap gap-1.5">
            {stackCounts.map(([tech, count]) => {
              const active = selectedStack.includes(tech);
              return (
                <button
                  key={tech}
                  type="button"
                  onClick={() => onToggleStack(tech)}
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
            onClick={onReset}
            className="border-border bg-surface text-fg-muted hover:border-fg-subtle hover:text-fg inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md border px-3 py-1.5 text-xs transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            <span>reset_filters</span>
          </button>
        )}
      </div>
    </aside>
  );
}
