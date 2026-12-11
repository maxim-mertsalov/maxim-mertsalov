export type TimelineEntry = {
  id: string;
  hash: string;
  ref?: string;
  period: string;
  title: string;
  org: string;
  summary: string;
  highlights: string[];
  stack: string[];
};

export type FeaturedSystem = {
  slug: string;
  repo: string;
  titlePrefix?: string;
  title: string;
  language: string;
  languageColor: string;
  status: string;
  summary: string;
  stack: string[];
  href: string;
};

export type StackSection = {
  section: string;
  items: { name: string; note: string }[];
};

export const CAREER_TIMELINE: TimelineEntry[] = [
  {
    id: "orange-iot",
    hash: "a8f31c2",
    ref: "HEAD -> main",
    period: "May 2026 – Present",
    title: "IoT Software Engineer (Part-time)",
    org: "Orange Slovensko · Bratislava",
    summary:
      "Commercial IoT systems, binary payload decoding, and sensor gateway prototypes.",
    highlights: [
      "Built binary payload parsers and protocol decoders in TypeScript for heterogeneous IoT devices.",
      "Prototyped a local BLE gateway collecting sensor packets and batching telemetry upstream.",
      "Added automated decoder unit tests and device health/filtering scripts for pipeline stability.",
    ],
    stack: ["TypeScript", "BLE", "Binary Protocols", "Node.js", "Unit Testing"],
  },
  {
    id: "genubar",
    hash: "7c2e9d1",
    ref: "tag: open-source",
    period: "Nov 2026 – Present",
    title: "Genubar — Global Menu System for GNOME",
    org: "github.com/genubar",
    summary:
      "Multi-crate Rust desktop infrastructure bringing a customizable macOS-style global menu bar to GNOME on Wayland.",
    highlights: [
      "Architected genubar-daemon, genubar-cli, genubar-settings, and genubar-installer crates.",
      "Implemented window & menu tracking over D-Bus, Canonical DBusMenu, and AT-SPI2.",
      "Wrote a custom LD_PRELOAD hook and TOML/Python rule engine for native GTK4 menu export.",
    ],
    stack: ["Rust", "Linux D-Bus", "AT-SPI2", "GTK4", "GJS", "LD_PRELOAD"],
  },
  {
    id: "esp32-provisioner",
    hash: "9e1a4f0",
    ref: "tag: embedded",
    period: "Mar – Apr 2026",
    title: "ESP32-C6 Bare-Metal Wi-Fi Provisioner",
    org: "Personal Systems Project",
    summary:
      "Zero-heap no_std Rust firmware running concurrent BLE and Wi-Fi tasks without an RTOS.",
    highlights: [
      "Built async bare-metal runtime on embassy, esp-hal, and static_cell.",
      "Designed a binary BLE GATT protocol (trouble-host) with 90-byte SSID pagination, IPv4/IPv6 setup, and a cross-platform CLI.",
    ],
    stack: ["Rust (no_std)", "Embassy", "esp-hal", "BLE GATT", "embassy_net"],
  },
  {
    id: "rust-auth",
    hash: "3d6b2a8",
    ref: "tag: backend",
    period: "Nov 2025 – Feb 2026",
    title: "Rust Authentication Microservice",
    org: "Backend Infrastructure",
    summary:
      "High-throughput auth & session service modeled as a strict registration state machine.",
    highlights: [
      "Prevented registration step-skipping via explicit state transitions.",
      "Implemented JWT refresh token rotation, Argon2 hashing, Redis session caching, and PostgreSQL persistence.",
    ],
    stack: ["Rust", "Actix-Web", "Tokio", "Redis", "PostgreSQL"],
  },
  {
    id: "fiit-stu",
    hash: "1f40c7e",
    ref: "edu",
    period: "Sep 2024 – Present",
    title: "BSc in Informatics (Computer Science)",
    org: "Slovak University of Technology (FIIT STU)",
    summary:
      "Core systems curriculum in Bratislava: OS internals, networking, databases, algorithms, and reverse engineering.",
    highlights: [
      "Deep coursework in Operating Systems, Computer Networks, Database Systems, Assembly, and Algorithms.",
    ],
    stack: ["C", "Assembly", "PostgreSQL", "Linux", "Networking"],
  },
  {
    id: "web-foundations",
    hash: "0a19b3c",
    ref: "init",
    period: "2020 – 2024",
    title: "Web & Fullstack Foundations → Rust",
    org: "Self-Taught & Freelance",
    summary:
      "Started building web apps, evolved from Python/Django and TypeScript/Next.js toward systems programming.",
    highlights: [
      "Shipped production websites with React, Next.js, Node.js, MongoDB, and PostgreSQL.",
      "Picked up Rust in 2023 and shifted focus to performance-critical backend and low-level tooling.",
    ],
    stack: ["TypeScript", "Next.js", "Python", "SQL", "Rust"],
  },
];

export const FEATURED_SYSTEMS: FeaturedSystem[] = [
  {
    slug: "genubar",
    repo: "genubar/genubar",
    title: "Genubar",
    language: "Rust",
    languageColor: "#dea584",
    status: "active",
    summary:
      "Multi-crate Rust global menu system for GNOME Shell on Wayland using D-Bus, DBusMenu, AT-SPI2, and a custom LD_PRELOAD hook.",
    stack: ["Rust", "D-Bus", "AT-SPI2", "GTK4"],
    href: "https://github.com/genubar/genubar",
  },
  {
    slug: "esp32c6-wifi-provisioner",
    repo: "maxim-mertsalov/esp32c6-wifi-provisioner",
    titlePrefix: "ESP32-C6",
    title: "BLE Provisioner",
    language: "Rust",
    languageColor: "#dea584",
    status: "bare-metal",
    summary:
      "Zero-heap no_std firmware running concurrent BLE GATT and Wi-Fi provisioning via Embassy, trouble-host, and embassy_net.",
    stack: ["no_std", "Embassy", "esp-hal", "BLE"],
    href: "https://github.com/maxim-mertsalov/esp32c6-wifi-provisioner",
  },
  {
    slug: "rust-auth-microservice",
    repo: "maxim-mertsalov/rust-auth-microservice",
    title: "Rust Auth Microservice",
    language: "Rust",
    languageColor: "#dea584",
    status: "backend",
    summary:
      "State-machine authentication service with Actix-Web, Tokio, Argon2 password hashing, JWT refresh rotation, and Redis caching.",
    stack: ["Actix-Web", "Tokio", "Redis", "PostgreSQL"],
    href: "https://github.com/maxim-mertsalov/rust-auth-microservice",
  },
];

export const STACK_SECTIONS: StackSection[] = [
  {
    section: "systems",
    items: [
      { name: "Rust", note: "primary · async & no_std" },
      { name: "C", note: "low-level & OS" },
      { name: "Linux Internals", note: "D-Bus · AT-SPI2 · IPC" },
      { name: "Assembly", note: "university & RE" },
    ],
  },
  {
    section: "embedded_and_iot",
    items: [
      { name: "ESP32-C6", note: "esp-hal · Embassy" },
      { name: "BLE / GATT", note: "trouble-host · gateways" },
      { name: "Binary Protocols", note: "parsers & decoders" },
      { name: "Async I/O", note: "zero-heap · state machines" },
    ],
  },
  {
    section: "backend_and_data",
    items: [
      { name: "Actix-Web / Tokio", note: "async Rust services" },
      { name: "TypeScript / Node.js", note: "IoT & web APIs" },
      { name: "PostgreSQL / SQL", note: "SQLx · Drizzle" },
      { name: "Redis / MongoDB", note: "caching & docs" },
    ],
  },
  {
    section: "web_and_tooling",
    items: [
      { name: "Next.js / React", note: "App Router · SSR" },
      { name: "Docker & Git", note: "CI/CD · workflows" },
      { name: "Python & Bash", note: "automation & scripts" },
      { name: "TCP/IP & HTTP", note: "networking" },
    ],
  },
];
