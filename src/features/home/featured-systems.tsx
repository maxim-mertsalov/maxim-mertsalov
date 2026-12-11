import { ArrowRight, ArrowUpRight, FolderGit2 } from "lucide-react";
import { ShellLink } from "@components/shell/shell-link";
import type { FeaturedSystem } from "./data";

export function FeaturedSystems({ projects }: { projects: FeaturedSystem[] }) {
  return (
    <section
      id="featured"
      className="border-border border-t"
      aria-label="Featured systems"
    >
      <div className="mx-auto w-full max-w-[1156px] px-5 py-20 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-fg-subtle flex items-center gap-2 text-xs">
              <FolderGit2 className="text-accent h-3.5 w-3.5" />
              <span>$ ls -la ~/featured</span>
            </div>
            <h2 className="text-fg mt-2 text-2xl font-normal tracking-tight">
              Selected Systems
            </h2>
          </div>

          <ShellLink
            href="/projects"
            className="text-blue hover:text-fg inline-flex items-center gap-1.5 text-xs transition-colors"
          >
            <span>_all_projects</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </ShellLink>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {projects.map((project) => (
            <div
              key={project.slug}
              className="group border-border bg-bg hover:border-fg-subtle flex flex-col justify-between rounded-xl border p-5 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-fg-subtle truncate">{project.repo}</span>
                  {project.href.startsWith("http") && (
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-fg-subtle hover:text-fg shrink-0 transition-colors"
                      aria-label={`Open ${project.title} on GitHub`}
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  )}
                </div>

                <div className="mt-3 flex items-start justify-between gap-2">
                  <ShellLink
                    href={`/projects/${project.slug}`}
                    className="text-fg group-hover:text-blue text-base font-normal leading-snug transition-colors"
                  >
                    {project.titlePrefix ? (
                      <>
                        <span className="block">{project.titlePrefix}</span>
                        <span className="whitespace-nowrap">{project.title}</span>
                      </>
                    ) : (
                      project.title
                    )}
                  </ShellLink>
                  <span className="border-border bg-surface text-fg-muted shrink-0 whitespace-nowrap rounded border px-1.5 py-0.5 text-[10px]">
                    {project.status}
                  </span>
                </div>

                <p className="text-fg-muted mt-3 text-xs leading-relaxed">
                  {project.summary}
                </p>
              </div>

              <div className="mt-5 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.map((item) => (
                    <span
                      key={item}
                      className="border-border bg-surface text-fg-subtle whitespace-nowrap rounded border px-2 py-0.5 text-[11px]"
                    >
                      {item}
                    </span>
                  ))}
                </div>

                <div className="border-border/70 text-fg-muted flex items-center justify-between gap-2 border-t pt-3 text-xs">
                  <span className="inline-flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: project.languageColor }}
                    />
                    <span>{project.language}</span>
                  </span>
                  <ShellLink
                    href={`/projects/${project.slug}`}
                    className="text-fg-subtle hover:text-fg inline-flex items-center gap-1 text-[11px] transition-colors"
                  >
                    <span>_details</span>
                    <ArrowRight className="h-3 w-3" />
                  </ShellLink>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
