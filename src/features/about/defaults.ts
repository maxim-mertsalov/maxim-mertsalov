import type { AboutAnnotation } from "@/db/schema";

export type DefaultAboutFileSeed = {
  slug: string;
  folder: string;
  title: string;
  language: string;
  sourceMode: string;
  content: string;
  notes: AboutAnnotation[];
  sortOrder: number;
};

export const DEFAULT_ABOUT_FILES: DefaultAboutFileSeed[] = [
  {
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
