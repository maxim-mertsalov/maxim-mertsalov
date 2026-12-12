import { asc, desc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { getDb, isDatabaseConfigured } from "@/db";
import {
  aboutFiles,
  projects,
  resumes,
  siteProfile,
  timelineEntries,
  type AboutAnnotation,
  type ProfileLinks,
  type SkillGroup,
  type SpokenLanguage,
} from "@/db/schema";
import {
  DEFAULT_RESUME_DOCUMENT,
  normalizeResumeDocument,
  type NormalizedResumeDocument,
} from "@/features/resume/defaults";
import {
  CAREER_TIMELINE,
  FEATURED_SYSTEMS,
  STACK_SECTIONS,
  type FeaturedSystem,
  type TimelineEntry,
} from "@/features/home/data";
import { siteConfig } from "./site";

export type PublicProfile = {
  name: string;
  alternateName: string;
  handle: string;
  role: string;
  tagline: string;
  summary: string;
  location: string;
  timezone: string;
  currentWork: string;
  currentStudy: string;
  email: string;
  phone: string;
  avatarUrl: string | null;
  links: ProfileLinks;
  languages: SpokenLanguage[];
  skillGroups: SkillGroup[];
};

const FALLBACK_PROFILE: PublicProfile = {
  name: siteConfig.name,
  alternateName: siteConfig.alternateName,
  handle: siteConfig.handle,
  role: siteConfig.role,
  tagline: siteConfig.tagline,
  summary:
    "Backend and systems software engineer focused on Rust, Linux internals, binary protocols, bare-metal embedded firmware, and lean backend architecture.",
  location: siteConfig.location,
  timezone: siteConfig.timezone,
  currentWork: "Orange Slovensko · IoT Software Engineer",
  currentStudy: "FIIT STU · BSc in Informatics",
  email: siteConfig.email,
  phone: siteConfig.phone,
  avatarUrl: null,
  links: { ...siteConfig.links },
  languages: [
    { name: "English", level: "Intermediate" },
    { name: "Russian", level: "Native" },
    { name: "Ukrainian", level: "Native" },
    { name: "Slovak", level: "Elementary" },
  ],
  skillGroups: STACK_SECTIONS.map((s) => ({
    section: s.section,
    label: s.section.replace(/_/g, " "),
    items: s.items,
  })),
};

const fetchCachedProfile = unstable_cache(
  async (): Promise<PublicProfile> => {
    if (!isDatabaseConfigured()) return FALLBACK_PROFILE;
    try {
      const db = getDb();
      const [row] = await db
        .select()
        .from(siteProfile)
        .where(eq(siteProfile.id, 1))
        .limit(1);

      if (!row) return FALLBACK_PROFILE;

      return {
        name: row.name,
        alternateName: row.alternateName,
        handle: row.handle,
        role: row.role,
        tagline: row.tagline,
        summary: row.summary,
        location: row.location,
        timezone: row.timezone,
        currentWork: row.currentWork,
        currentStudy: row.currentStudy,
        email: row.email,
        phone: row.phone,
        avatarUrl: row.avatarUrl,
        links: row.links,
        languages: row.languages,
        skillGroups: row.skillGroups,
      };
    } catch {
      return FALLBACK_PROFILE;
    }
  },
  ["site-profile"],
  { tags: ["profile"], revalidate: 3600 }
);

const fetchCachedTimeline = unstable_cache(
  async (): Promise<TimelineEntry[]> => {
    if (!isDatabaseConfigured()) return CAREER_TIMELINE;
    try {
      const db = getDb();
      const rows = await db
        .select()
        .from(timelineEntries)
        .where(eq(timelineEntries.visible, true))
        .orderBy(asc(timelineEntries.sortOrder), asc(timelineEntries.id));

      if (rows.length === 0) return CAREER_TIMELINE;

      return rows.map((row) => ({
        id: row.slug,
        hash: row.hash,
        ref: row.ref ?? undefined,
        period: row.period,
        title: row.title,
        org: row.org,
        summary: row.summary,
        highlights: row.highlights,
        stack: row.stack,
      }));
    } catch {
      return CAREER_TIMELINE;
    }
  },
  ["visible-timeline"],
  { tags: ["timeline"], revalidate: 3600 }
);

const fetchCachedFeaturedProjects = unstable_cache(
  async (): Promise<FeaturedSystem[]> => {
    if (!isDatabaseConfigured()) return FEATURED_SYSTEMS;
    try {
      const db = getDb();
      const rows = await db
        .select()
        .from(projects)
        .where(eq(projects.featured, true))
        .orderBy(asc(projects.sortOrder), asc(projects.id));

      const visible = rows.filter((row) => row.visible).slice(0, 3);
      if (visible.length === 0) return FEATURED_SYSTEMS;

      return visible.map((row) => ({
        slug: row.slug,
        repo: row.githubFullName ?? row.slug,
        titlePrefix: row.titlePrefix ?? undefined,
        title: row.title,
        language: row.language ?? "Code",
        languageColor: row.languageColor ?? "#8b949e",
        status: row.status,
        summary: row.summary,
        stack: row.stack.slice(0, 4),
        href: row.repoUrl ?? row.liveUrl ?? "/projects",
      }));
    } catch {
      return FEATURED_SYSTEMS;
    }
  },
  ["featured-projects"],
  { tags: ["projects"], revalidate: 3600 }
);

export type PublicProject = {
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
  githubPushedAt: string | null;
  readmeRaw: string | null;
  resumeBullets: string[];
  featured: boolean;
  sortOrder: number;
};

const FALLBACK_PROJECTS: PublicProject[] = FEATURED_SYSTEMS.map((item, idx) => ({
  id: idx + 1,
  slug: item.slug,
  githubFullName: item.repo,
  title: item.title,
  titlePrefix: item.titlePrefix ?? null,
  summary: item.summary,
  content: null,
  categories: ["systems"],
  stack: item.stack,
  language: item.language,
  languageColor: item.languageColor,
  status: item.status,
  period: null,
  repoUrl: item.href,
  liveUrl: null,
  previewImage: null,
  stars: 0,
  forks: 0,
  githubPushedAt: null,
  readmeRaw: null,
  resumeBullets: [],
  featured: true,
  sortOrder: idx,
}));

const fetchCachedVisibleProjects = unstable_cache(
  async (): Promise<PublicProject[]> => {
    if (!isDatabaseConfigured()) return FALLBACK_PROJECTS;
    try {
      const db = getDb();
      const rows = await db
        .select()
        .from(projects)
        .where(eq(projects.visible, true))
        .orderBy(asc(projects.sortOrder), asc(projects.id));

      if (rows.length === 0) return FALLBACK_PROJECTS;

      return rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        githubFullName: row.githubFullName,
        title: row.title,
        titlePrefix: row.titlePrefix,
        summary: row.summary,
        content: row.content,
        categories: row.categories,
        stack: row.stack,
        language: row.language,
        languageColor: row.languageColor,
        status: row.status,
        period: row.period,
        repoUrl: row.repoUrl,
        liveUrl: row.liveUrl,
        previewImage: row.previewImage,
        stars: row.stars,
        forks: row.forks,
        githubPushedAt: row.githubPushedAt ? row.githubPushedAt.toISOString() : null,
        readmeRaw: row.readmeRaw,
        resumeBullets: row.resumeBullets,
        featured: row.featured,
        sortOrder: row.sortOrder,
      }));
    } catch {
      return FALLBACK_PROJECTS;
    }
  },
  ["visible-projects"],
  { tags: ["projects"], revalidate: 3600 }
);

export async function getSiteProfile(): Promise<PublicProfile> {
  return fetchCachedProfile();
}

export async function getVisibleTimeline(): Promise<TimelineEntry[]> {
  return fetchCachedTimeline();
}

export async function getFeaturedProjects(): Promise<FeaturedSystem[]> {
  return fetchCachedFeaturedProjects();
}

export async function getVisibleProjects(): Promise<PublicProject[]> {
  return fetchCachedVisibleProjects();
}

export type PublicAboutFile = {
  id: number;
  slug: string;
  folder: string;
  title: string;
  language: string;
  sourceMode: string;
  content: string;
  notes: AboutAnnotation[];
  sortOrder: number;
};

const FALLBACK_ABOUT_FILES: PublicAboutFile[] = [
  {
    id: 1,
    slug: "README.md",
    folder: "root",
    title: "README.md",
    language: "md",
    sourceMode: "custom",
    content: `# Maksym Mertsalov

Backend & Systems Software Engineer based in Bratislava, Slovakia.
Working on IoT systems at Orange Slovensko and studying Informatics at FIIT STU.

## Directory Map
- \`work/profile.rs\` — structured profile generated live from the database
- \`work/stack.toml\` — languages, systems, and tooling config
- \`work/timeline.log\` — git-log career & project history
- \`work/principles.md\` — how I think about architecture and code
- \`personal/setup.json\` — hardware, OS, and spoken languages
- \`personal/hobbies.md\` — music, atmospheric games, and interests
- \`personal/roadmap.md\` — what I am deepening and exploring next
- \`CREDITS.md\` — acknowledgements and tech stack`,
    notes: [],
    sortOrder: 0,
  },
  {
    id: 2,
    slug: "work/profile.rs",
    folder: "work",
    title: "profile.rs",
    language: "rust",
    sourceMode: "generated",
    content: "",
    notes: [
      {
        line: 16,
        label: "overview",
        body: "Core profile data synced across the portfolio and resume.",
      },
    ],
    sortOrder: 1,
  },
  {
    id: 3,
    slug: "work/stack.toml",
    folder: "work",
    title: "stack.toml",
    language: "toml",
    sourceMode: "generated",
    content: "",
    notes: [],
    sortOrder: 2,
  },
  {
    id: 4,
    slug: "work/timeline.log",
    folder: "work",
    title: "timeline.log",
    language: "git-log",
    sourceMode: "generated",
    content: "",
    notes: [],
    sortOrder: 3,
  },
  {
    id: 5,
    slug: "work/principles.md",
    folder: "work",
    title: "principles.md",
    language: "md",
    sourceMode: "custom",
    content: `# Engineering Principles

- **Pragmatic architecture over hype:** pick the simplest structure that stays predictable, testable, and fast.
- **Systems-level curiosity:** understand what happens under the hood — memory layout, IPC, binary framing, network packets.
- **Modular boundaries:** split responsibilities cleanly so every component can be reasoned about on its own.
- **Reliability first:** explicit state machines, strict types, and unit tests on protocol boundaries.`,
    notes: [],
    sortOrder: 4,
  },
  {
    id: 6,
    slug: "personal/setup.json",
    folder: "personal",
    title: "setup.json",
    language: "json",
    sourceMode: "custom",
    content: `{
  "location": "Bratislava, Slovakia",
  "origin": "Ukraine",
  "machines": {
    "daily": "MacBook (portable dev & daily work)",
    "systems": "Lenovo laptop (Linux / Windows dual-boot — Linux for systems work)"
  },
  "languages": {
    "Russian": "Native",
    "Ukrainian": "Native",
    "English": "Intermediate -> targeting B2/C1",
    "Slovak": "Elementary",
    "Chinese": "Beginner (HSK 1)"
  },
  "learning_next": ["C++", "Cybersecurity & Reverse Engineering"]
}`,
    notes: [],
    sortOrder: 5,
  },
  {
    id: 7,
    slug: "personal/hobbies.md",
    folder: "personal",
    title: "hobbies.md",
    language: "md",
    sourceMode: "custom",
    content: `# Beyond Code

- **Music:** exploring piano and guitar basics — enjoying the slow, steady rhythm of learning chords and simple melodies.
- **Games:** drawn to worlds with strong atmosphere and lore — Hollow Knight and the Metro trilogy (2033, Last Light, Exodus).
- **Languages & Travel:** learning Chinese (HSK 1), interested in Asia, student exchanges, and chess.
- **Tinkering:** Linux desktop customization, hardware experiments, and building small CLI tools.`,
    notes: [],
    sortOrder: 6,
  },
  {
    id: 8,
    slug: "personal/roadmap.md",
    folder: "personal",
    title: "roadmap.md",
    language: "md",
    sourceMode: "custom",
    content: `# Roadmap

## Engineering
- Deepen Rust skills across Linux internals, async I/O, and bare-metal \`no_std\` firmware.
- Pick up C++ for low-level systems and cross-ecosystem tooling.
- Explore cybersecurity fundamentals and reverse engineering.

## Study & Languages
- Complete BSc in Informatics at FIIT STU while working on production IoT systems.
- Push English toward B2/C1, keep building Slovak, and continue learning Chinese (HSK 1).`,
    notes: [],
    sortOrder: 7,
  },
  {
    id: 9,
    slug: "CREDITS.md",
    folder: "root",
    title: "CREDITS.md",
    language: "md",
    sourceMode: "custom",
    content: `# Credits

The original floating window frame idea was inspired by WindFleuret's portfolio.
The layout, palette, interactive terminal, and architecture were built from scratch.

## Stack
- **Framework:** Next.js 16, React 19, TypeScript
- **Styling:** Tailwind CSS v4, Fira Code, Lucide icons
- **Data & Highlighting:** Neon Postgres, Drizzle ORM, Shiki`,
    notes: [],
    sortOrder: 8,
  },
];

const fetchCachedAboutFiles = unstable_cache(
  async (): Promise<PublicAboutFile[]> => {
    if (!isDatabaseConfigured()) return FALLBACK_ABOUT_FILES;
    try {
      const db = getDb();
      const rows = await db
        .select()
        .from(aboutFiles)
        .where(eq(aboutFiles.visible, true))
        .orderBy(asc(aboutFiles.sortOrder), asc(aboutFiles.id));

      if (rows.length === 0) return FALLBACK_ABOUT_FILES;

      return rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        folder: row.folder,
        title: row.title,
        language: row.language,
        sourceMode: row.sourceMode,
        content: row.content,
        notes: row.notes,
        sortOrder: row.sortOrder,
      }));
    } catch {
      return FALLBACK_ABOUT_FILES;
    }
  },
  ["visible-about-files"],
  { tags: ["about"], revalidate: 3600 }
);

export async function getVisibleAboutFiles(): Promise<PublicAboutFile[]> {
  return fetchCachedAboutFiles();
}

export async function getProjectBySlug(
  slug: string
): Promise<PublicProject | null> {
  const all = await fetchCachedVisibleProjects();
  return all.find((p) => p.slug === slug) ?? null;
}

export type PublicResume = {
  id: number;
  slug: string;
  name: string;
  isPrimary: boolean;
  data: NormalizedResumeDocument;
  pdfUrl: string | null;
  publishedAt: string | null;
  updatedAt: string;
};

const FALLBACK_PUBLIC_RESUME: PublicResume = {
  id: 0,
  slug: "master",
  name: "Master Resume",
  isPrimary: true,
  data: DEFAULT_RESUME_DOCUMENT,
  pdfUrl: null,
  publishedAt: null,
  updatedAt: new Date(0).toISOString(),
};

const fetchCachedPublicResumes = unstable_cache(
  async (): Promise<PublicResume[]> => {
    if (!isDatabaseConfigured()) return [FALLBACK_PUBLIC_RESUME];
    try {
      const db = getDb();
      const rows = await db
        .select()
        .from(resumes)
        .where(eq(resumes.isPublic, true))
        .orderBy(desc(resumes.isPrimary), asc(resumes.id));

      if (rows.length === 0) return [FALLBACK_PUBLIC_RESUME];

      return rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        name: row.name,
        isPrimary: row.isPrimary,
        data: normalizeResumeDocument(row.publishedData ?? row.data),
        pdfUrl: row.pdfUrl,
        publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
        updatedAt: row.updatedAt.toISOString(),
      }));
    } catch {
      return [FALLBACK_PUBLIC_RESUME];
    }
  },
  ["public-resumes"],
  { tags: ["resumes"], revalidate: 3600 }
);

export async function getPrimaryResume(): Promise<PublicResume> {
  const all = await fetchCachedPublicResumes();
  return all.find((r) => r.isPrimary) ?? all[0] ?? FALLBACK_PUBLIC_RESUME;
}

export async function getPublicResumeBySlug(
  slug: string
): Promise<PublicResume | null> {
  const all = await fetchCachedPublicResumes();
  return all.find((r) => r.slug === slug) ?? null;
}

export async function getPublicResumes(): Promise<PublicResume[]> {
  return fetchCachedPublicResumes();
}
