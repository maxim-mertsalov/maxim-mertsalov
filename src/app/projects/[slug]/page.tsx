import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Code2,
  GitFork,
  Star,
} from "lucide-react";
import { SimpleMarkdown } from "@components/markdown/simple-markdown";
import { getProjectBySlug } from "@/lib/content";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };

  const fullTitle = project.titlePrefix
    ? `${project.titlePrefix} ${project.title}`
    : project.title;

  return buildPageMetadata({
    title: fullTitle,
    description: project.summary,
    path: `/projects/${project.slug}`,
    type: "article",
  });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const fullTitle = project.titlePrefix
    ? `${project.titlePrefix} ${project.title}`
    : project.title;
  const writeup = project.content?.trim() || project.readmeRaw?.trim() || null;

  return (
    <div className="flex h-full flex-col md:overflow-hidden">
      <div className="border-border bg-bg flex h-10 shrink-0 items-center justify-between border-b px-4 text-xs">
        <Link
          href="/projects"
          className="text-fg-muted hover:text-fg inline-flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>_projects</span>
        </Link>
        <span className="text-fg-subtle truncate">./projects/{project.slug}</span>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-8 md:px-8">
        <div className="mx-auto max-w-3xl space-y-8">
          <header className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="border-border bg-bg text-accent rounded border px-2 py-0.5 text-[11px]">
                {project.status}
              </span>
              {project.language && (
                <span className="text-fg-muted inline-flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: project.languageColor ?? "#8b949e" }}
                  />
                  {project.language}
                </span>
              )}
              {project.period && (
                <span className="text-fg-subtle inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {project.period}
                </span>
              )}
              {project.stars > 0 && (
                <span className="text-yellow inline-flex items-center gap-1">
                  <Star className="h-3.5 w-3.5" />
                  {project.stars}
                </span>
              )}
              {project.forks > 0 && (
                <span className="text-fg-subtle inline-flex items-center gap-1">
                  <GitFork className="h-3.5 w-3.5" />
                  {project.forks}
                </span>
              )}
            </div>

            <h1 className="text-fg text-2xl font-normal sm:text-3xl">
              {fullTitle}
            </h1>

            <p className="text-fg-muted text-sm leading-relaxed">
              {project.summary}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border-border bg-surface-raised text-fg hover:border-accent/60 hover:bg-hover inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 transition-colors"
                >
                  <Code2 className="text-accent h-3.5 w-3.5" />
                  <span>view_source</span>
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border-blue/50 bg-blue/15 text-fg hover:bg-blue/25 inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 transition-colors"
                >
                  <span>live_demo</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </header>

          {project.previewImage && (
            <div className="border-border relative aspect-[16/9] w-full overflow-hidden rounded-xl border bg-bg">
              <Image
                src={project.previewImage}
                alt={fullTitle}
                fill
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-cover"
              />
            </div>
          )}

          {/* Stack & Categories */}
          <div className="border-border bg-bg flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-xs">
            <div className="flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <Link
                  key={tech}
                  href={`/projects?stack=${encodeURIComponent(tech)}`}
                  className="border-border bg-surface text-fg-muted hover:border-blue hover:text-fg rounded border px-2 py-0.5 text-[11px] transition-colors"
                >
                  {tech}
                </Link>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {project.categories.map((cat) => (
                <Link
                  key={cat}
                  href={`/projects?cat=${encodeURIComponent(cat)}`}
                  className="text-blue hover:underline text-xs"
                >
                  #{cat}
                </Link>
              ))}
            </div>
          </div>

          {project.resumeBullets.length > 0 && (
            <section className="border-border bg-bg rounded-xl border p-5">
              <h2 className="text-accent text-xs">[highlights]</h2>
              <ul className="text-fg-muted mt-3 space-y-2 text-xs leading-relaxed sm:text-sm">
                {project.resumeBullets.map((bullet, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="text-accent select-none">-</span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {writeup && (
            <section className="border-border bg-bg rounded-xl border p-5 sm:p-6">
              <div className="text-fg-subtle border-border mb-4 border-b pb-2.5 text-xs">
                README.md
              </div>
              <SimpleMarkdown
                content={writeup}
                repoFullName={project.githubFullName}
              />
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
