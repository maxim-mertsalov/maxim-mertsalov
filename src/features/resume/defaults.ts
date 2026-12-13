import { z } from "zod";
import type {
  BuiltInSectionKey,
  ResumeCustomItem,
  ResumeCustomSection,
  ResumeDocument,
  ResumeExperienceItem,
  ResumeProjectItem,
  ResumeSettings,
} from "@/db/schema";
import { siteConfig } from "@/lib/site";
import { stripBulletPrefix } from "./rich-text";

export const DEFAULT_SECTION_ORDER: BuiltInSectionKey[] = [
  "summary",
  "languages",
  "skills",
  "education",
  "experience",
  "projects",
];

export const DEFAULT_SECTION_TITLES: Record<BuiltInSectionKey, string> = {
  summary: "Summary",
  languages: "Languages",
  skills: "Skills",
  education: "Education",
  experience: "Experience",
  projects: "Projects",
};

export const DEFAULT_SECTION_ICONS: Record<BuiltInSectionKey, string> = {
  summary: "summary",
  languages: "languages",
  skills: "skills",
  education: "education",
  experience: "experience",
  projects: "projects",
};

export type NormalizedResumeSettings = Required<ResumeSettings>;

export type NormalizedResumeExperienceItem = Omit<
  ResumeExperienceItem,
  "description" | "bullets"
> & {
  description: string;
  bullets: string[];
};

export type NormalizedResumeProjectItem = Omit<
  ResumeProjectItem,
  "description" | "bullets"
> & {
  description: string;
  bullets: string[];
};

export type NormalizedResumeCustomItem = Omit<
  ResumeCustomItem,
  "description" | "bullets"
> & {
  description: string;
  bullets: string[];
};

export type NormalizedResumeCustomSection = Omit<ResumeCustomSection, "items"> & {
  items: NormalizedResumeCustomItem[];
};

export type NormalizedResumeDocument = Omit<
  ResumeDocument,
  "experience" | "projects" | "customSections" | "settings"
> & {
  experience: NormalizedResumeExperienceItem[];
  projects: NormalizedResumeProjectItem[];
  customSections: NormalizedResumeCustomSection[];
  settings: NormalizedResumeSettings;
};

export function mergeLegacyBullets(
  description: string | undefined,
  bullets: string[] | undefined
): string {
  const legacyLines = (bullets ?? [])
    .map((line) => stripBulletPrefix(line))
    .filter(Boolean)
    .map((line) => `- ${line}`);

  if (description !== undefined) {
    if (legacyLines.length === 0) return description;
    const trimmed = description.trim();
    return trimmed
      ? `${trimmed}\n${legacyLines.join("\n")}`
      : legacyLines.join("\n");
  }

  return legacyLines.join("\n");
}

export const DEFAULT_RESUME_SETTINGS: NormalizedResumeSettings = {
  accentColor: "#a0442a",
  showAvatar: true,
  avatarShape: "rounded",
  showSectionIcons: true,
  fontFamily: "sans",
  fontSize: 9.5,
  lineHeight: 1.34,
  pageMargin: 18,
  sectionGap: 8,
  skillsColumns: 4,
  languagesColumns: 4,
  sectionOrder: [...DEFAULT_SECTION_ORDER],
  hiddenSections: [],
  sectionTitles: { ...DEFAULT_SECTION_TITLES },
  sectionIcons: { ...DEFAULT_SECTION_ICONS },
};

export const DEFAULT_RESUME_DOCUMENT: NormalizedResumeDocument = {
  basics: {
    name: siteConfig.name,
    headline: "Backend & Systems Software Engineer | Rust & Linux Infrastructure",
    email: siteConfig.email,
    phone: siteConfig.phone,
    location: siteConfig.location,
    website: siteConfig.baseUrl,
    github: siteConfig.links.github,
    linkedin: siteConfig.links.linkedin,
    summary:
      "Backend and systems software engineer studying Informatics at FIIT STU, with commercial experience in IoT and network systems. Focused on Rust, Linux internals, and fast, memory-safe software. Experienced in building backend services, binary protocols, bare-metal embedded firmware, and Linux desktop tools. I prefer clean, practical code over unnecessary complexity.",
  },
  languages: [
    { name: "English", level: "Intermediate" },
    { name: "Russian", level: "Native" },
    { name: "Ukrainian", level: "Native" },
    { name: "Slovak", level: "Elementary" },
  ],
  skills: [
    {
      id: "languages",
      title: "Languages",
      items: ["Rust", "TypeScript", "C", "Python", "SQL", "Assembly"],
    },
    {
      id: "backend-systems",
      title: "Backend & Systems",
      items: [
        "Linux Internals",
        "D-Bus / IPC",
        "Actix-Web",
        "Tokio",
        "Node.js",
        "REST APIs",
        "SQLx",
      ],
    },
    {
      id: "networking-db",
      title: "Networking & Databases",
      items: [
        "TCP/IP",
        "UDP",
        "HTTP",
        "Binary Protocols",
        "AT-SPI2",
        "PostgreSQL",
        "Redis",
        "MongoDB",
      ],
    },
    {
      id: "core-tools",
      title: "Core & Tools",
      items: [
        "Memory Safety",
        "Async I/O",
        "State Machines",
        "Unit Testing",
        "Git",
        "Docker",
        "Bash",
        "Cargo",
      ],
    },
  ],
  education: [
    {
      id: "fiit-stu",
      institution: "Slovak University of Technology in Bratislava (FIIT STU)",
      degree: "Bachelor's Degree in Informatics (Computer Science)",
      location: "Bratislava, Slovakia",
      period: "Sep 2024 – Present",
      details:
        "Focus on Operating Systems, Computer & Communication Networks, Database Systems, Algorithms & Data Structures.",
    },
  ],
  experience: [
    {
      id: "orange-slovensko",
      company: "Orange Slovensko",
      role: "IoT Software Engineer (Part-time)",
      location: "Bratislava, Slovakia",
      period: "May 2026 – Present",
      description: [
        "- Built binary payload parsers and protocol decoders in TypeScript to convert raw data from various IoT devices into a unified format for the main platform.",
        "- Prototyped a local Bluetooth Low Energy (BLE) gateway service to collect data from nearby sensors and send it in batches to backend servers.",
        "- Wrote scripts to filter, sort, and check the health of active devices, and fixed bugs in data processing pipelines to keep the system stable.",
        "- Added unit tests for the decoder pipeline to verify parsing accuracy and catch bugs before releasing protocol updates.",
      ].join("\n"),
      bullets: [],
    },
  ],
  projects: [
    {
      id: "genubar",
      projectSlug: "genubar",
      name: "Genubar - macOS-Style Global Menu System for GNOME",
      period: "Nov 2026 – Present",
      stack: ["Rust", "Linux D-Bus", "AT-SPI2", "GTK4", "GJS", "TOML"],
      url: "https://github.com/genubar/genubar",
      description: [
        "- Built a modular multi-crate Rust system (genubar-daemon, genubar-cli, genubar-settings, genubar-installer) that adds a customizable global menu bar to GNOME Shell on Wayland.",
        "- Implemented window and menu tracking via D-Bus, Canonical DBusMenu, and AT-SPI2, plus a custom LD_PRELOAD hook and TOML/Python rule engine for native GTK4 menu export and merging.",
      ].join("\n"),
      bullets: [],
    },
    {
      id: "esp32-provisioner",
      projectSlug: "esp32c6-wifi-provisioner",
      name: "ESP32-C6 BLE Wi-Fi Provisioning System",
      period: "Mar 2026 – Apr 2026",
      stack: [
        "Rust (no_std)",
        "Embassy",
        "esp-hal",
        "trouble-host (BLE)",
        "embassy_net",
      ],
      url: "https://github.com/maxim-mertsalov/esp32c6-wifi-provisioner",
      description: [
        "- Built bare-metal (no_std), zero-heap Rust firmware for the ESP32-C6 using embassy, esp-hal, and static_cell to run concurrent BLE and Wi-Fi tasks without an OS.",
        "- Designed a binary BLE GATT protocol (trouble-host) with 90-byte SSID pagination, IPv4/IPv6 (DHCP/Static) setup, and connectivity checks (embassy_net), plus a cross-platform CLI client.",
      ].join("\n"),
      bullets: [],
    },
    {
      id: "rust-auth",
      projectSlug: "rust-auth-microservice",
      name: "Rust Authentication Microservice",
      period: "Nov 2025 – Feb 2026",
      stack: ["Rust", "Actix-Web", "Tokio", "Redis", "PostgreSQL"],
      url: "https://github.com/maxim-mertsalov/rust-auth-microservice",
      description: [
        "- Built a fast authentication and session service using a state machine to prevent users from skipping registration steps.",
        "- Added JWT refresh token rotation and Argon2 password hashing, moving frequent session checks to a Redis cache.",
      ].join("\n"),
      bullets: [],
    },
  ],
  customSections: [],
  settings: { ...DEFAULT_RESUME_SETTINGS },
};

export function normalizeResumeDocument(
  raw: ResumeDocument | null | undefined
): NormalizedResumeDocument {
  if (!raw) return structuredClone(DEFAULT_RESUME_DOCUMENT);

  const customSections: NormalizedResumeCustomSection[] = Array.isArray(
    raw.customSections
  )
    ? raw.customSections.map((sec) => ({
        ...sec,
        items: (sec.items ?? []).map((item) => ({
          ...item,
          description: mergeLegacyBullets(item.description, item.bullets),
          bullets: [],
        })),
      }))
    : [];
  const customKeys = customSections.map((s) => `custom:${s.id}`);

  const baseOrder =
    Array.isArray(raw.settings?.sectionOrder) && raw.settings.sectionOrder.length > 0
      ? raw.settings.sectionOrder
      : [...DEFAULT_SECTION_ORDER];

  const validSet = new Set<string>([...DEFAULT_SECTION_ORDER, ...customKeys]);
  const dedupedOrder: string[] = [];
  for (const key of baseOrder) {
    if (validSet.has(key) && !dedupedOrder.includes(key)) {
      dedupedOrder.push(key);
    }
  }
  for (const key of [...DEFAULT_SECTION_ORDER, ...customKeys]) {
    if (!dedupedOrder.includes(key)) dedupedOrder.push(key);
  }

  return {
    basics: {
      ...DEFAULT_RESUME_DOCUMENT.basics,
      ...raw.basics,
    },
    languages: Array.isArray(raw.languages) ? raw.languages : [],
    skills: Array.isArray(raw.skills) ? raw.skills : [],
    education: Array.isArray(raw.education) ? raw.education : [],
    experience: Array.isArray(raw.experience)
      ? raw.experience.map((exp) => ({
          ...exp,
          description: mergeLegacyBullets(exp.description, exp.bullets),
          bullets: [],
        }))
      : [],
    projects: Array.isArray(raw.projects)
      ? raw.projects.map((proj) => ({
          ...proj,
          description: mergeLegacyBullets(proj.description, proj.bullets),
          bullets: [],
        }))
      : [],
    customSections,
    settings: {
      accentColor: raw.settings?.accentColor || DEFAULT_RESUME_SETTINGS.accentColor,
      showAvatar:
        typeof raw.settings?.showAvatar === "boolean"
          ? raw.settings.showAvatar
          : DEFAULT_RESUME_SETTINGS.showAvatar,
      avatarShape: raw.settings?.avatarShape ?? DEFAULT_RESUME_SETTINGS.avatarShape,
      showSectionIcons:
        typeof raw.settings?.showSectionIcons === "boolean"
          ? raw.settings.showSectionIcons
          : DEFAULT_RESUME_SETTINGS.showSectionIcons,
      fontFamily: raw.settings?.fontFamily ?? DEFAULT_RESUME_SETTINGS.fontFamily,
      fontSize: raw.settings?.fontSize ?? DEFAULT_RESUME_SETTINGS.fontSize,
      lineHeight: raw.settings?.lineHeight ?? DEFAULT_RESUME_SETTINGS.lineHeight,
      pageMargin: raw.settings?.pageMargin ?? DEFAULT_RESUME_SETTINGS.pageMargin,
      sectionGap: raw.settings?.sectionGap ?? DEFAULT_RESUME_SETTINGS.sectionGap,
      skillsColumns:
        raw.settings?.skillsColumns ?? DEFAULT_RESUME_SETTINGS.skillsColumns,
      languagesColumns:
        raw.settings?.languagesColumns ?? DEFAULT_RESUME_SETTINGS.languagesColumns,
      sectionOrder: dedupedOrder,
      hiddenSections: Array.isArray(raw.settings?.hiddenSections)
        ? raw.settings.hiddenSections
        : [],
      sectionTitles: {
        ...DEFAULT_SECTION_TITLES,
        ...(raw.settings?.sectionTitles ?? {}),
      },
      sectionIcons: {
        ...DEFAULT_SECTION_ICONS,
        ...(raw.settings?.sectionIcons ?? {}),
      },
    },
  };
}

export const resumeDocumentSchema = z.object({
  basics: z.object({
    name: z.string().max(120),
    headline: z.string().max(240),
    email: z.string().max(200),
    phone: z.string().max(80),
    location: z.string().max(120),
    website: z.string().max(240),
    websiteLabel: z.string().max(120).optional(),
    github: z.string().max(240),
    githubLabel: z.string().max(120).optional(),
    linkedin: z.string().max(240),
    linkedinLabel: z.string().max(120).optional(),
    avatarUrl: z.string().max(500).optional(),
    summary: z.string().max(2500),
  }),
  languages: z.array(
    z.object({
      name: z.string().max(80),
      level: z.string().max(80),
    })
  ),
  skills: z.array(
    z.object({
      id: z.string().max(80),
      title: z.string().max(100),
      items: z.array(z.string().max(80)),
    })
  ),
  education: z.array(
    z.object({
      id: z.string().max(80),
      institution: z.string().max(200),
      degree: z.string().max(200),
      location: z.string().max(120),
      period: z.string().max(80),
      details: z.string().max(1000),
    })
  ),
  experience: z.array(
    z.object({
      id: z.string().max(80),
      company: z.string().max(160),
      role: z.string().max(160),
      location: z.string().max(120),
      period: z.string().max(80),
      description: z.string().max(4000).optional(),
      bullets: z.array(z.string().max(1000)).optional(),
    })
  ),
  projects: z.array(
    z.object({
      id: z.string().max(80),
      projectSlug: z.string().max(120).optional(),
      name: z.string().max(200),
      period: z.string().max(80),
      stack: z.array(z.string().max(80)),
      url: z.string().max(300).optional(),
      description: z.string().max(4000).optional(),
      bullets: z.array(z.string().max(1000)).optional(),
    })
  ),
  customSections: z
    .array(
      z.object({
        id: z.string().max(80),
        title: z.string().max(120),
        items: z.array(
          z.object({
            id: z.string().max(80),
            title: z.string().max(200),
            subtitle: z.string().max(200).optional(),
            period: z.string().max(80).optional(),
            url: z.string().max(300).optional(),
            description: z.string().max(4000).optional(),
            bullets: z.array(z.string().max(1000)).optional(),
          })
        ),
      })
    )
    .optional(),
  settings: z.object({
    accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#a0442a"),
    showAvatar: z.boolean().default(true),
    avatarShape: z.enum(["rounded", "circle", "square"]).optional(),
    showSectionIcons: z.boolean().optional(),
    fontFamily: z.enum(["sans", "serif", "mono"]).optional(),
    fontSize: z.number().min(8).max(12).optional(),
    lineHeight: z.number().min(1.15).max(1.7).optional(),
    pageMargin: z.number().min(10).max(60).optional(),
    sectionGap: z.number().min(4).max(24).optional(),
    skillsColumns: z.union([z.literal(2), z.literal(3), z.literal(4)]).optional(),
    languagesColumns: z.union([z.literal(2), z.literal(3), z.literal(4)]).optional(),
    sectionOrder: z.array(z.string().max(100)).optional(),
    hiddenSections: z.array(z.string().max(100)).optional(),
    sectionTitles: z.record(z.string(), z.string().max(100)).optional(),
    sectionIcons: z.record(z.string(), z.string().max(40)).optional(),
  }),
});

export function hasUnpublishedChanges(
  draft: ResumeDocument,
  published: ResumeDocument | null | undefined
): boolean {
  if (!published) return true;
  return (
    JSON.stringify(normalizeResumeDocument(draft)) !==
    JSON.stringify(normalizeResumeDocument(published))
  );
}
