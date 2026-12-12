import { eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { projects } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { LANGUAGE_COLORS } from "@/lib/github";
import { siteConfig } from "@/lib/site";

type GitHubRepo = {
  name: string;
  full_name: string;
  html_url: string;
  homepage: string | null;
  description: string | null;
  fork: boolean;
  archived: boolean;
  private: boolean;
  language: string | null;
  topics?: string[];
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
};

const syncBodySchema = z.object({
  orgs: z
    .array(
      z
        .string()
        .trim()
        .min(1)
        .max(60)
        .regex(/^[a-zA-Z0-9-]+$/, "Invalid GitHub organization name")
    )
    .max(10)
    .optional(),
  includePrivate: z.boolean().optional(),
});

function ghHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "maxim-mertsalov-portfolio-admin",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function fetchRepos(url: string): Promise<GitHubRepo[]> {
  const res = await fetch(url, {
    headers: ghHeaders(),
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (!res.ok) return [];
  const data: unknown = await res.json();
  return Array.isArray(data) ? (data as GitHubRepo[]) : [];
}

async function fetchReadme(fullName: string): Promise<string | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${fullName}/readme`, {
      headers: ghHeaders(),
      signal: AbortSignal.timeout(6000),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { content?: string };
    if (!json.content) return null;
    return Buffer.from(json.content, "base64").toString("utf8").trim();
  } catch {
    return null;
  }
}

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function inferCategories(repo: GitHubRepo): string[] {
  const topics = (repo.topics ?? []).map((t) => t.toLowerCase());
  const cats = new Set<string>();

  if (topics.some((t) => ["rust", "linux", "gnome", "dbus", "systems"].includes(t))) {
    cats.add("systems");
  }
  if (topics.some((t) => ["embedded", "esp32", "iot", "ble", "firmware"].includes(t))) {
    cats.add("embedded");
  }
  if (topics.some((t) => ["backend", "api", "microservice", "auth"].includes(t))) {
    cats.add("backend");
  }
  if (topics.some((t) => ["web", "nextjs", "react", "frontend"].includes(t))) {
    cats.add("web");
  }
  if (cats.size === 0) {
    if (repo.language === "Rust" || repo.language === "C") cats.add("systems");
    else if (repo.language === "TypeScript" || repo.language === "JavaScript")
      cats.add("web");
    else cats.add("other");
  }

  return Array.from(cats);
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const parsed = syncBodySchema.safeParse(body);
  const orgs = parsed.success && parsed.data.orgs
    ? parsed.data.orgs
    : [...siteConfig.githubOrgs];
  const includePrivate = Boolean(
    parsed.success && parsed.data.includePrivate && process.env.GITHUB_TOKEN?.trim()
  );

  const userUrl = includePrivate
    ? "https://api.github.com/user/repos?affiliation=owner&per_page=100&sort=pushed"
    : `https://api.github.com/users/${siteConfig.githubUsername}/repos?per_page=100&sort=pushed`;

  const urls = [
    userUrl,
    ...orgs.map(
      (org) =>
        `https://api.github.com/orgs/${encodeURIComponent(org)}/repos?type=${includePrivate ? "all" : "public"}&per_page=100&sort=pushed`
    ),
  ];

  const batches = await Promise.all(urls.map(fetchRepos));
  const seen = new Set<string>();
  const repos: GitHubRepo[] = [];

  for (const batch of batches) {
    for (const repo of batch) {
      if (repo.fork || seen.has(repo.full_name)) continue;
      if (repo.full_name.toLowerCase() === `${siteConfig.githubUsername}/${siteConfig.githubUsername}`.toLowerCase()) {
        continue;
      }
      if (!includePrivate && repo.private) continue;
      seen.add(repo.full_name);
      repos.push(repo);
    }
  }

  if (repos.length === 0) {
    return NextResponse.json(
      { error: "No repositories returned from GitHub (check rate limit or GITHUB_TOKEN)" },
      { status: 502 }
    );
  }

  const db = getDb();
  const existing = await db.select().from(projects);
  const byFullName = new Map(
    existing
      .filter((row) => row.githubFullName)
      .map((row) => [row.githubFullName!.toLowerCase(), row])
  );
  const usedSlugs = new Set(existing.map((row) => row.slug));

  let createdCount = 0;
  let updatedCount = 0;
  let nextSortOrder =
    existing.reduce((max, row) => Math.max(max, row.sortOrder), -1) + 1;

  // Fetch READMEs for visible matched repos in parallel instead of sequentially
  const visibleMatches = repos.filter((repo) => {
    const match = byFullName.get(repo.full_name.toLowerCase());
    return Boolean(match?.visible);
  });
  const readmeEntries = await Promise.all(
    visibleMatches.map(async (repo) => [
      repo.full_name.toLowerCase(),
      await fetchReadme(repo.full_name),
    ] as const)
  );
  const readmeByRepo = new Map(readmeEntries);

  for (const repo of repos) {
    const match = byFullName.get(repo.full_name.toLowerCase());
    const languageColor = repo.language
      ? LANGUAGE_COLORS[repo.language] ?? "#8b949e"
      : null;
    const pushedAt = repo.pushed_at ? new Date(repo.pushed_at) : null;

    if (match) {
      // Refresh live GitHub metrics only; preserve manual overrides (title, summary, stack, cover, visibility)
      const readmeRaw = readmeByRepo.get(repo.full_name.toLowerCase()) ?? match.readmeRaw;
      await db
        .update(projects)
        .set({
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          language: repo.language ?? match.language,
          languageColor: languageColor ?? match.languageColor,
          githubPushedAt: pushedAt,
          repoUrl: match.repoUrl || repo.html_url,
          liveUrl: match.liveUrl || (repo.homepage?.trim() || null),
          readmeRaw,
          syncedAt: new Date(),
        })
        .where(eq(projects.id, match.id));
      updatedCount++;
      continue;
    }

    let slug = toSlug(repo.name);
    if (!slug || usedSlugs.has(slug)) {
      slug = toSlug(repo.full_name.replace("/", "-"));
    }
    if (usedSlugs.has(slug)) continue;
    usedSlugs.add(slug);

    const stack = Array.from(
      new Set([
        ...(repo.language ? [repo.language] : []),
        ...(repo.topics ?? []).slice(0, 5),
      ])
    );

    await db.insert(projects).values({
      slug,
      githubFullName: repo.full_name,
      title: repo.name.replace(/[-_]+/g, " "),
      summary: repo.description?.trim() || `Repository ${repo.full_name}`,
      categories: inferCategories(repo),
      stack,
      language: repo.language,
      languageColor,
      status: repo.archived ? "archived" : "active",
      repoUrl: repo.html_url,
      liveUrl: repo.homepage?.trim() || null,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      githubPushedAt: pushedAt,
      visible: false,
      featured: false,
      sortOrder: nextSortOrder++,
      syncedAt: new Date(),
    });
    createdCount++;
  }

  revalidateTag("projects", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/projects");

  return NextResponse.json({
    ok: true,
    totalFetched: repos.length,
    createdCount,
    updatedCount,
  });
}
