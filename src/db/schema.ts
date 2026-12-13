import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export type ProfileLinks = {
  github: string;
  genubar?: string;
  linkedin: string;
  telegram: string;
  instagram?: string;
};

export type SpokenLanguage = {
  name: string;
  level: string;
};

export type SkillGroup = {
  section: string;
  label: string;
  items: { name: string; note: string }[];
};

export type AboutAnnotation = {
  line: number;
  label: string;
  body: string;
  href?: string;
};

export type ResumeExperienceItem = {
  id: string;
  company: string;
  role: string;
  location: string;
  period: string;
  description?: string;
  bullets?: string[];
};

export type ResumeEducationItem = {
  id: string;
  institution: string;
  degree: string;
  location: string;
  period: string;
  details: string;
};

export type ResumeProjectItem = {
  id: string;
  projectSlug?: string;
  name: string;
  period: string;
  stack: string[];
  url?: string;
  description?: string;
  bullets?: string[];
};

export type ResumeSkillCategory = {
  id: string;
  title: string;
  items: string[];
};

export type ResumeCustomItem = {
  id: string;
  title: string;
  subtitle?: string;
  period?: string;
  url?: string;
  description?: string;
  bullets?: string[];
};

export type ResumeCustomSection = {
  id: string;
  title: string;
  items: ResumeCustomItem[];
};

export type BuiltInSectionKey =
  | "summary"
  | "languages"
  | "skills"
  | "education"
  | "experience"
  | "projects";

export type ResumeFontFamily = "sans" | "serif" | "mono";
export type ResumeAvatarShape = "rounded" | "circle" | "square";

export type ResumeSettings = {
  accentColor: string;
  showAvatar: boolean;
  avatarShape?: ResumeAvatarShape;
  showSectionIcons?: boolean;
  fontFamily?: ResumeFontFamily;
  fontSize?: number;
  lineHeight?: number;
  pageMargin?: number;
  sectionGap?: number;
  skillsColumns?: 2 | 3 | 4;
  languagesColumns?: 2 | 3 | 4;
  sectionOrder?: string[];
  hiddenSections?: string[];
  sectionTitles?: Record<string, string>;
  sectionIcons?: Record<string, string>;
};

export type ResumeDocument = {
  basics: {
    name: string;
    headline: string;
    email: string;
    phone: string;
    location: string;
    website: string;
    websiteLabel?: string;
    github: string;
    githubLabel?: string;
    linkedin: string;
    linkedinLabel?: string;
    avatarUrl?: string;
    summary: string;
  };
  languages: SpokenLanguage[];
  skills: ResumeSkillCategory[];
  education: ResumeEducationItem[];
  experience: ResumeExperienceItem[];
  projects: ResumeProjectItem[];
  customSections?: ResumeCustomSection[];
  settings: ResumeSettings;
};

export const siteProfile = pgTable("site_profile", {
  id: integer("id").primaryKey().default(1),
  name: text("name").notNull(),
  alternateName: text("alternate_name").notNull().default("Maxim Mertsalov"),
  handle: text("handle").notNull().default("maxim-mertsalov"),
  role: text("role").notNull(),
  tagline: text("tagline").notNull(),
  summary: text("summary").notNull(),
  location: text("location").notNull(),
  timezone: text("timezone").notNull().default("Europe/Bratislava"),
  currentWork: text("current_work").notNull(),
  currentStudy: text("current_study").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  avatarUrl: text("avatar_url"),
  links: jsonb("links").$type<ProfileLinks>().notNull(),
  languages: jsonb("languages").$type<SpokenLanguage[]>().notNull(),
  skillGroups: jsonb("skill_groups").$type<SkillGroup[]>().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const timelineEntries = pgTable("timeline_entries", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  hash: text("hash").notNull(),
  ref: text("ref"),
  kind: text("kind").notNull().default("work"),
  period: text("period").notNull(),
  title: text("title").notNull(),
  org: text("org").notNull(),
  summary: text("summary").notNull(),
  highlights: jsonb("highlights").$type<string[]>().notNull(),
  stack: jsonb("stack").$type<string[]>().notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  visible: boolean("visible").notNull().default(true),
  showInResume: boolean("show_in_resume").notNull().default(false),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  githubFullName: text("github_full_name").unique(),
  title: text("title").notNull(),
  titlePrefix: text("title_prefix"),
  summary: text("summary").notNull(),
  content: text("content"),
  categories: jsonb("categories").$type<string[]>().notNull(),
  stack: jsonb("stack").$type<string[]>().notNull(),
  language: text("language"),
  languageColor: text("language_color"),
  status: text("status").notNull().default("completed"),
  period: text("period"),
  repoUrl: text("repo_url"),
  liveUrl: text("live_url"),
  previewImage: text("preview_image"),
  stars: integer("stars").notNull().default(0),
  forks: integer("forks").notNull().default(0),
  githubPushedAt: timestamp("github_pushed_at"),
  readmeRaw: text("readme_raw"),
  resumeBullets: jsonb("resume_bullets").$type<string[]>().notNull().default([]),
  visible: boolean("visible").notNull().default(true),
  featured: boolean("featured").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  syncedAt: timestamp("synced_at"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const aboutFiles = pgTable("about_files", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  folder: text("folder").notNull(),
  title: text("title").notNull(),
  language: text("language").notNull().default("md"),
  sourceMode: text("source_mode").notNull().default("custom"),
  content: text("content").notNull().default(""),
  notes: jsonb("notes").$type<AboutAnnotation[]>().notNull().default([]),
  sortOrder: integer("sort_order").notNull().default(0),
  visible: boolean("visible").notNull().default(true),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const resumes = pgTable("resumes", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  isPrimary: boolean("is_primary").notNull().default(false),
  isPublic: boolean("is_public").notNull().default(false),
  data: jsonb("data").$type<ResumeDocument>().notNull(),
  publishedData: jsonb("published_data").$type<ResumeDocument>(),
  pdfUrl: text("pdf_url"),
  publishedAt: timestamp("published_at"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  body: text("body").notNull(),
  ipHash: text("ip_hash").notNull(),
  telegramDelivered: boolean("telegram_delivered").notNull().default(false),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type SiteProfileRow = typeof siteProfile.$inferSelect;
export type TimelineEntryRow = typeof timelineEntries.$inferSelect;
export type ProjectRow = typeof projects.$inferSelect;
export type AboutFileRow = typeof aboutFiles.$inferSelect;
export type ResumeRow = typeof resumes.$inferSelect;
export type ContactMessageRow = typeof contactMessages.$inferSelect;
