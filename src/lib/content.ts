import { asc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { getDb, isDatabaseConfigured } from "@/db";
import {
  projects,
  siteProfile,
  timelineEntries,
  type ProfileLinks,
  type SkillGroup,
  type SpokenLanguage,
} from "@/db/schema";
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

export async function getSiteProfile(): Promise<PublicProfile> {
  return fetchCachedProfile();
}

export async function getVisibleTimeline(): Promise<TimelineEntry[]> {
  return fetchCachedTimeline();
}

export async function getFeaturedProjects(): Promise<FeaturedSystem[]> {
  return fetchCachedFeaturedProjects();
}
