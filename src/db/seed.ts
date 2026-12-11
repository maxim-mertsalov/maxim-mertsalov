import { config } from "dotenv";

config({ path: ".env.local" });
config({ path: ".env" });

import { getDb } from "./index";
import {
  aboutFiles,
  projects,
  resumes,
  siteProfile,
  timelineEntries,
  type ResumeDocument,
} from "./schema";
import { CAREER_TIMELINE, STACK_SECTIONS } from "../features/home/data";
import { siteConfig } from "../lib/site";

const INITIAL_RESUME: ResumeDocument = {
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
      bullets: [
        "Built binary payload parsers and protocol decoders in TypeScript to convert raw data from various IoT devices into a unified format for the main platform.",
        "Prototyped a local Bluetooth Low Energy (BLE) gateway service to collect data from nearby sensors and send it in batches to backend servers.",
        "Wrote scripts to filter, sort, and check the health of active devices, and fixed bugs in data processing pipelines to keep the system stable.",
        "Added unit tests for the decoder pipeline to verify parsing accuracy and catch bugs before releasing protocol updates.",
      ],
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
      bullets: [
        "Built a modular multi-crate Rust system (genubar-daemon, genubar-cli, genubar-settings, genubar-installer) that adds a customizable global menu bar to GNOME Shell on Wayland.",
        "Implemented window and menu tracking via D-Bus, Canonical DBusMenu, and AT-SPI2, plus a custom LD_PRELOAD hook and TOML/Python rule engine for native GTK4 menu export and merging.",
      ],
    },
    {
      id: "esp32-provisioner",
      projectSlug: "esp32c6-wifi-provisioner",
      name: "ESP32-C6 BLE Wi-Fi Provisioning System",
      period: "Mar 2026 – Apr 2026",
      stack: ["Rust (no_std)", "Embassy", "esp-hal", "trouble-host (BLE)", "embassy_net"],
      url: "https://github.com/maxim-mertsalov/esp32c6-wifi-provisioner",
      bullets: [
        "Built bare-metal (no_std), zero-heap Rust firmware for the ESP32-C6 using embassy, esp-hal, and static_cell to run concurrent BLE and Wi-Fi tasks without an OS.",
        "Designed a binary BLE GATT protocol (trouble-host) with 90-byte SSID pagination, IPv4/IPv6 (DHCP/Static) setup, and connectivity checks (embassy_net), plus a cross-platform CLI client.",
      ],
    },
    {
      id: "rust-auth",
      projectSlug: "rust-auth-microservice",
      name: "Rust Authentication Microservice",
      period: "Nov 2025 – Feb 2026",
      stack: ["Rust", "Actix-Web", "Tokio", "Redis", "PostgreSQL"],
      url: "https://github.com/maxim-mertsalov/rust-auth-microservice",
      bullets: [
        "Built a fast authentication and session service using a state machine to prevent users from skipping registration steps.",
        "Added JWT refresh token rotation and Argon2 password hashing, moving frequent session checks to a Redis cache.",
      ],
    },
  ],
  settings: {
    accentColor: "#9f3a2f",
    showAvatar: true,
  },
};

const INITIAL_PROJECTS = [
  {
    slug: "genubar",
    githubFullName: "genubar/genubar",
    title: "Genubar",
    titlePrefix: null,
    summary:
      "Multi-crate Rust global menu system for GNOME Shell on Wayland using D-Bus, DBusMenu, AT-SPI2, and a custom LD_PRELOAD hook.",
    categories: ["systems", "linux"],
    stack: ["Rust", "D-Bus", "AT-SPI2", "GTK4", "GJS", "TOML"],
    language: "Rust",
    languageColor: "#dea584",
    status: "active",
    period: "Nov 2026 – Present",
    repoUrl: "https://github.com/genubar/genubar",
    liveUrl: null,
    previewImage: null,
    resumeBullets: INITIAL_RESUME.projects[0].bullets,
    visible: true,
    featured: true,
    sortOrder: 0,
  },
  {
    slug: "esp32c6-wifi-provisioner",
    githubFullName: "maxim-mertsalov/esp32c6-wifi-provisioner",
    title: "BLE Provisioner",
    titlePrefix: "ESP32-C6",
    summary:
      "Zero-heap no_std firmware running concurrent BLE GATT and Wi-Fi provisioning via Embassy, trouble-host, and embassy_net.",
    categories: ["embedded", "systems"],
    stack: ["Rust", "no_std", "Embassy", "esp-hal", "BLE"],
    language: "Rust",
    languageColor: "#dea584",
    status: "bare-metal",
    period: "Mar 2026 – Apr 2026",
    repoUrl: "https://github.com/maxim-mertsalov/esp32c6-wifi-provisioner",
    liveUrl: null,
    previewImage: null,
    resumeBullets: INITIAL_RESUME.projects[1].bullets,
    visible: true,
    featured: true,
    sortOrder: 1,
  },
  {
    slug: "rust-auth-microservice",
    githubFullName: "maxim-mertsalov/rust-auth-microservice",
    title: "Rust Auth Microservice",
    titlePrefix: null,
    summary:
      "State-machine authentication service with Actix-Web, Tokio, Argon2 password hashing, JWT refresh rotation, and Redis caching.",
    categories: ["backend", "systems"],
    stack: ["Rust", "Actix-Web", "Tokio", "Redis", "PostgreSQL", "JWT"],
    language: "Rust",
    languageColor: "#dea584",
    status: "backend",
    period: "Nov 2025 – Feb 2026",
    repoUrl: "https://github.com/maxim-mertsalov/rust-auth-microservice",
    liveUrl: null,
    previewImage: "/projects/rust_auth_microservice.webp",
    resumeBullets: INITIAL_RESUME.projects[2].bullets,
    visible: true,
    featured: true,
    sortOrder: 2,
  },
  {
    slug: "gravity-runner",
    githubFullName: "maxim-mertsalov/GravityRunner",
    title: "Gravity Runner",
    titlePrefix: null,
    summary:
      "Java arcade game built around gravity inversion mechanics and clean OOP / SOLID design.",
    categories: ["game"],
    stack: ["Java", "OOP", "SOLID"],
    language: "Java",
    languageColor: "#b07219",
    status: "completed",
    period: "Apr 2025 – Jun 2025",
    repoUrl: "https://github.com/maxim-mertsalov/GravityRunner",
    liveUrl: null,
    previewImage: "/projects/gravity_runner.webp",
    resumeBullets: [
      "Built an arcade game in Java featuring gravity-inversion mechanics and modular SOLID architecture.",
    ],
    visible: true,
    featured: false,
    sortOrder: 3,
  },
  {
    slug: "smart-scriptolog",
    githubFullName: "maxim-mertsalov/smart-scriptolog_landing",
    title: "Smart Scriptolog",
    titlePrefix: null,
    summary: "Multilingual sales-scripts landing page and content site built with Next.js.",
    categories: ["web"],
    stack: ["Next.js", "TypeScript", "SCSS", "MongoDB"],
    language: "TypeScript",
    languageColor: "#3178c6",
    status: "completed",
    period: "2024",
    repoUrl: "https://github.com/maxim-mertsalov/smart-scriptolog_landing",
    liveUrl: "https://s-script.site",
    previewImage: "/projects/s-script.webp",
    resumeBullets: [],
    visible: true,
    featured: false,
    sortOrder: 4,
  },
  {
    slug: "the-family-estate",
    githubFullName: "maxim-mertsalov/family-estate-landyng",
    title: "The Family Estate",
    titlePrefix: null,
    summary: "Real estate landing page with blog articles and lead contact form.",
    categories: ["web"],
    stack: ["Next.js", "SCSS", "MongoDB"],
    language: "TypeScript",
    languageColor: "#3178c6",
    status: "completed",
    period: "2023",
    repoUrl: "https://github.com/maxim-mertsalov/family-estate-landyng",
    liveUrl: "https://family-estate-landyng-git-main-maxim-mertsalov.vercel.app/",
    previewImage: "/projects/cyprus.webp",
    resumeBullets: [],
    visible: true,
    featured: false,
    sortOrder: 5,
  },
  {
    slug: "dobrobut-nacii",
    githubFullName: "maxim-mertsalov/dobrobut-nacii",
    title: "Dobrobut Nacii",
    titlePrefix: null,
    summary: "Landing page for an interactive financial literacy board game.",
    categories: ["web"],
    stack: ["HTML", "CSS", "JavaScript"],
    language: "JavaScript",
    languageColor: "#f1e05a",
    status: "completed",
    period: "2023",
    repoUrl: "https://github.com/maxim-mertsalov/dobrobut-nacii",
    liveUrl: "https://maxim-mertsalov.github.io/dobrobut-nacii/",
    previewImage: "/projects/dobrobut.webp",
    resumeBullets: [],
    visible: true,
    featured: false,
    sortOrder: 6,
  },
];

const INITIAL_ABOUT_FILES = [
  {
    slug: "work/profile.rs",
    folder: "work",
    title: "profile.rs",
    language: "rust",
    sourceMode: "generated",
    content: "",
    notes: [],
    sortOrder: 0,
  },
  {
    slug: "work/stack.toml",
    folder: "work",
    title: "stack.toml",
    language: "toml",
    sourceMode: "generated",
    content: "",
    notes: [],
    sortOrder: 1,
  },
  {
    slug: "work/timeline.log",
    folder: "work",
    title: "timeline.log",
    language: "git-log",
    sourceMode: "generated",
    content: "",
    notes: [],
    sortOrder: 2,
  },
  {
    slug: "personal/hobbies.md",
    folder: "personal",
    title: "hobbies.md",
    language: "md",
    sourceMode: "custom",
    content: `# Beyond Code

- Music: learning piano and guitar basics — enjoying the slow, steady rhythm of practice.
- Games: atmospheric worlds with strong lore like Hollow Knight and the Metro series (2033, Last Light, Exodus).
- Languages & Travel: improving English toward B2/C1, learning Chinese foundations (HSK 1), interested in Asia and student exchanges.
- Hardware & Strategy: chess, Linux customization, and electronics tinkering.`,
    notes: [],
    sortOrder: 3,
  },
  {
    slug: "README.md",
    folder: "root",
    title: "README.md",
    language: "md",
    sourceMode: "custom",
    content: `# Maksym Mertsalov

Backend & Systems Software Engineer based in Bratislava, Slovakia.
Currently working on IoT systems at Orange Slovensko and studying Informatics at FIIT STU.

Browse the sidebar files to inspect my stack, engineering timeline, and personal notes.`,
    notes: [],
    sortOrder: 4,
  },
];

async function seed() {
  const db = getDb();

  await db
    .insert(siteProfile)
    .values({
      id: 1,
      name: siteConfig.name,
      alternateName: siteConfig.alternateName,
      handle: siteConfig.handle,
      role: siteConfig.role,
      tagline: siteConfig.tagline,
      summary: INITIAL_RESUME.basics.summary,
      location: siteConfig.location,
      timezone: siteConfig.timezone,
      currentWork: "Orange Slovensko · IoT Software Engineer",
      currentStudy: "FIIT STU · BSc in Informatics",
      email: siteConfig.email,
      phone: siteConfig.phone,
      links: { ...siteConfig.links },
      languages: INITIAL_RESUME.languages,
      skillGroups: STACK_SECTIONS.map((group) => ({
        section: group.section,
        label: group.section.replace(/_/g, " "),
        items: group.items,
      })),
    })
    .onConflictDoNothing({ target: siteProfile.id });

  for (let i = 0; i < CAREER_TIMELINE.length; i++) {
    const item = CAREER_TIMELINE[i];
    await db
      .insert(timelineEntries)
      .values({
        slug: item.id,
        hash: item.hash,
        ref: item.ref ?? null,
        kind: item.ref === "edu" ? "education" : item.id === "orange-iot" ? "work" : "project",
        period: item.period,
        title: item.title,
        org: item.org,
        summary: item.summary,
        highlights: item.highlights,
        stack: item.stack,
        sortOrder: i,
        visible: true,
        showInResume: item.id === "orange-iot" || item.id === "fiit-stu",
      })
      .onConflictDoNothing({ target: timelineEntries.slug });
  }

  for (const project of INITIAL_PROJECTS) {
    await db
      .insert(projects)
      .values(project)
      .onConflictDoNothing({ target: projects.slug });
  }

  for (const file of INITIAL_ABOUT_FILES) {
    await db
      .insert(aboutFiles)
      .values(file)
      .onConflictDoNothing({ target: aboutFiles.slug });
  }

  await db
    .insert(resumes)
    .values({
      slug: "master",
      name: "Master Resume",
      isPrimary: true,
      isPublic: true,
      data: INITIAL_RESUME,
    })
    .onConflictDoNothing({ target: resumes.slug });

  console.log("Database seed completed (existing rows preserved).");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
