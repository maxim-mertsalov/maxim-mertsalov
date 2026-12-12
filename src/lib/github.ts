import { siteConfig } from "./site";

export type LanguageShare = {
  name: string;
  percent: number;
  color: string;
};

export type GitHubOverview = {
  publicRepos: number;
  totalStars: number;
  latestRepo: {
    fullName: string;
    url: string;
    pushedAt: string;
  } | null;
  topLanguages: LanguageShare[];
};

type GitHubRepoPayload = {
  name: string;
  full_name: string;
  html_url: string;
  fork: boolean;
  language: string | null;
  stargazers_count: number;
  pushed_at: string;
};

export const LANGUAGE_COLORS: Record<string, string> = {
  Rust: "#dea584",
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  C: "#555555",
  "C++": "#f34b7d",
  Python: "#3572a5",
  Java: "#b07219",
  Shell: "#89e051",
  HTML: "#e34c26",
  CSS: "#563d7c",
  SCSS: "#c6538c",
};

const FALLBACK_OVERVIEW: GitHubOverview = {
  publicRepos: 22,
  totalStars: 0,
  latestRepo: {
    fullName: "genubar/genubar",
    url: "https://github.com/genubar/genubar",
    pushedAt: "",
  },
  topLanguages: [
    { name: "Rust", percent: 42, color: LANGUAGE_COLORS.Rust },
    { name: "TypeScript", percent: 28, color: LANGUAGE_COLORS.TypeScript },
    { name: "C", percent: 12, color: LANGUAGE_COLORS.C },
    { name: "Python", percent: 10, color: LANGUAGE_COLORS.Python },
    { name: "Java", percent: 8, color: LANGUAGE_COLORS.Java },
  ],
};

function buildHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "maxim-mertsalov-portfolio",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

async function fetchRepoList(url: string): Promise<GitHubRepoPayload[]> {
  const res = await fetch(url, {
    headers: buildHeaders(),
    signal: AbortSignal.timeout(5000),
    next: { revalidate: 3600 },
  });
  if (!res.ok) return [];
  const data: unknown = await res.json();
  return Array.isArray(data) ? (data as GitHubRepoPayload[]) : [];
}

export async function getGitHubOverview(): Promise<GitHubOverview> {
  try {
    const urls = [
      `https://api.github.com/users/${siteConfig.githubUsername}/repos?per_page=100&sort=pushed`,
      ...siteConfig.githubOrgs.map(
        (org) => `https://api.github.com/orgs/${org}/repos?per_page=100&sort=pushed`
      ),
    ];

    const batches = await Promise.all(urls.map(fetchRepoList));
    const seen = new Set<string>();
    const repos: GitHubRepoPayload[] = [];

    for (const batch of batches) {
      for (const repo of batch) {
        if (repo.fork || seen.has(repo.full_name)) continue;
        seen.add(repo.full_name);
        repos.push(repo);
      }
    }

    if (repos.length === 0) return FALLBACK_OVERVIEW;

    repos.sort(
      (a, b) => new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime()
    );

    const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);

    const langCounts = new Map<string, number>();
    for (const repo of repos) {
      if (!repo.language) continue;
      langCounts.set(repo.language, (langCounts.get(repo.language) ?? 0) + 1);
    }

    const totalWithLang = Array.from(langCounts.values()).reduce((a, b) => a + b, 0);
    const topLanguages: LanguageShare[] =
      totalWithLang > 0
        ? Array.from(langCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([name, count]) => ({
              name,
              percent: Math.max(1, Math.round((count / totalWithLang) * 100)),
              color: LANGUAGE_COLORS[name] ?? "#8b949e",
            }))
        : FALLBACK_OVERVIEW.topLanguages;

    const latest = repos[0];

    return {
      publicRepos: repos.length,
      totalStars,
      latestRepo: latest
        ? {
            fullName: latest.full_name,
            url: latest.html_url,
            pushedAt: latest.pushed_at,
          }
        : FALLBACK_OVERVIEW.latestRepo,
      topLanguages,
    };
  } catch {
    return FALLBACK_OVERVIEW;
  }
}

export function formatRelativeDate(isoDate: string): string {
  if (!isoDate) return "recently";
  const diffMs = Date.now() - new Date(isoDate).getTime();
  if (Number.isNaN(diffMs) || diffMs < 0) return "recently";

  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  if (hours < 1) return "just now";
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;

  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}
