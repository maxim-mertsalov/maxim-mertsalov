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
} from "./schema";
import { CAREER_TIMELINE, STACK_SECTIONS } from "../features/home/data";
import { DEFAULT_ABOUT_FILES } from "../features/about/defaults";
import { DEFAULT_RESUME_DOCUMENT } from "../features/resume/defaults";
import { siteConfig } from "../lib/site";

const INITIAL_RESUME = DEFAULT_RESUME_DOCUMENT;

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

  for (const file of DEFAULT_ABOUT_FILES) {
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
      publishedData: INITIAL_RESUME,
      publishedAt: new Date(),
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
