"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Code2, FolderGit2, Star } from "lucide-react";
import type { PublicProject } from "@/lib/content";

export function ProjectCard({
  project,
  index,
  onToggleCategory,
  onToggleStack,
}: {
  project: PublicProject;
  index: number;
  onToggleCategory: (cat: string) => void;
  onToggleStack: (tech: string) => void;
}) {
  const displayTitle = project.titlePrefix
    ? `${project.titlePrefix} ${project.title}`
    : project.title;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="truncate">
          <span className="text-blue">
            Project {String(index + 1).padStart(2, "0")}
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
            className="border-border bg-surface relative block aspect-[16/8] w-full overflow-hidden border-b"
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
            className="border-border bg-surface-raised/50 hover:bg-surface-raised/80 flex flex-col justify-between gap-3 border-b p-4 transition-colors"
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
            <div className="text-fg text-base font-normal">{displayTitle}</div>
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
                    onClick={() => onToggleCategory(cat)}
                    className="text-blue cursor-pointer hover:underline"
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
                      backgroundColor: project.languageColor ?? "#8b949e",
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
                    onClick={() => onToggleStack(tech)}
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
}
