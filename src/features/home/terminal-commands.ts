import { ACHIEVEMENTS, getUnlockedAchievements } from "@/lib/achievements";
import type { PublicProfile } from "@/lib/content";
import { siteConfig } from "@/lib/site";

export type CommandAction =
  | { type: "output"; lines: string[] }
  | { type: "clear" }
  | { type: "navigate"; href: string; lines: string[] }
  | { type: "external"; url: string; lines: string[] }
  | { type: "snake"; lines: string[] }
  | { type: "hack"; lines: string[] }
  | { type: "wipe"; lines: string[] };

const HOLLOW_LINES = ["Shaw!", "Edido!", "Git gud!"] as const;

const ROUTE_TARGETS: Record<string, string> = {
  home: "/",
  "~": "/",
  "/": "/",
  about: "/about",
  "/about": "/about",
  projects: "/projects",
  "/projects": "/projects",
  resume: "/resume",
  "/resume": "/resume",
  contact: "/contact",
  "/contact": "/contact",
};

const WIPE_LOG = [
  "rm: removing '/boot/vmlinuz-6.12.0-rust' ...",
  "rm: removing '/usr/bin/*' ...",
  "rm: removing '/home/maksym/projects/*' ...",
  "rm: removing '/home/maksym/resume.pdf' ...",
  "rm: removing '/etc/passwd' ...",
  "rm: removing '/var/log/*' ...",
  "kernel panic - not syncing: VFS: unable to mount root fs",
  "[system halted — reload page to recover]",
];

function isRootWipeCmd(normalized: string): boolean {
  return (
    /^rm\s+(-[a-z]+\s+)*\/\*?$/.test(normalized) ||
    /^rm\s+.*--no-preserve-root.*\/\*?$/.test(normalized)
  );
}

function formatLocalDate(timezone: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZoneName: "short",
  }).format(new Date());
}

export function runTerminalCommand(
  rawInput: string,
  profile: PublicProfile,
  history: string[],
  hollowCount = 0
): CommandAction {
  const trimmed = rawInput.trim();
  const normalized = trimmed.replace(/\s+/g, " ");
  const lower = normalized.toLowerCase();
  const parts = normalized.split(" ");
  const cmd = parts[0].toLowerCase();
  const args = parts.slice(1);
  const argText = trimmed.slice(parts[0].length).trim();

  if (lower === "clear") {
    return { type: "clear" };
  }

  if (lower === "help") {
    return {
      type: "output",
      lines: [
        "available commands:",
        "  whoami     — session & host info",
        "  stack      — primary languages & systems",
        "  projects   — open /projects",
        "  about      — open /about",
        "  resume     — open /resume",
        "  contact    — open /contact",
        "  github     — open github.com/maxim-mertsalov",
        "  clear      — reset terminal log",
        '  ...plus hidden unix commands & "achievements"',
      ],
    };
  }

  if (lower === "whoami") {
    return {
      type: "output",
      lines: [
        "guest@bratislava (uid=1000, groups=curious,visitor)",
        `host  : ${profile.name} — ${profile.role}`,
        `work  : ${profile.currentWork}`,
        `study : ${profile.currentStudy}`,
      ],
    };
  }

  if (lower === "stack") {
    return {
      type: "output",
      lines: profile.skillGroups.map(
        (g) => `${g.section}: ${g.items.map((i) => i.name).join(", ")}`
      ),
    };
  }

  if (lower === "projects" || lower === "ls projects") {
    return { type: "navigate", href: "/projects", lines: ["opening /projects ..."] };
  }
  if (lower === "about") {
    return { type: "navigate", href: "/about", lines: ["opening /about ..."] };
  }
  if (lower === "resume" || lower === "cv") {
    return { type: "navigate", href: "/resume", lines: ["opening /resume ..."] };
  }
  if (lower === "contact") {
    return { type: "navigate", href: "/contact", lines: ["opening /contact ..."] };
  }
  if (lower === "github") {
    return {
      type: "external",
      url: profile.links.github,
      lines: [`opening ${profile.links.github} ...`],
    };
  }

  if (cmd === "sysinfo") {
    if (args.includes("--brief") || args.includes("-b")) {
      return {
        type: "output",
        lines: [
          `role     : ${profile.role}`,
          `work     : ${profile.currentWork}`,
          `edu      : ${profile.currentStudy}`,
          `focus    : Rust · Linux · ESP32-C6 · IoT`,
          `location : ${profile.location}`,
        ],
      };
    }
    return { type: "navigate", href: "/about", lines: ["opening /about ..."] };
  }

  if (
    lower === "snake" ||
    lower === "play snake" ||
    lower === "./bin/snake" ||
    lower === "bin/snake" ||
    cmd === "python" ||
    cmd === "python3"
  ) {
    return { type: "snake", lines: ["launching bin/snake ..."] };
  }

  if (cmd === "pwd") {
    const origin =
      typeof window !== "undefined" ? window.location.origin : siteConfig.baseUrl;
    return { type: "output", lines: [origin] };
  }

  if (cmd === "date") {
    return { type: "output", lines: [formatLocalDate(profile.timezone)] };
  }

  if (cmd === "echo") {
    const origin =
      typeof window !== "undefined" ? window.location.origin : siteConfig.baseUrl;
    const expanded = argText
      .replace(/^["']|["']$/g, "")
      .replace(/\$USER\b/g, "guest")
      .replace(/\$HOME\b/g, origin)
      .replace(/\$SHELL\b/g, "/bin/zsh");
    return { type: "output", lines: [expanded] };
  }

  if (cmd === "ls") {
    const showAll = args.some((a) => a.startsWith("-") && (a.includes("a") || a.includes("l")));
    if (showAll) {
      return {
        type: "output",
        lines: [
          "drwxr-xr-x  about/",
          "drwxr-xr-x  projects/",
          "drwxr-xr-x  contact/",
          "-rwxr-xr-x  bin/snake*",
          "-rw-r--r--  README.md",
          "-rw-r--r--  resume.pdf",
          "-rw-------  .secrets",
        ],
      };
    }
    return {
      type: "output",
      lines: ["README.md   about/   projects/   resume.pdf   contact/   bin/snake*"],
    };
  }

  if (cmd === "cd") {
    const target = (args[0] ?? "~").replace(/\/$/, "") || "/";
    if (target === "..") {
      return { type: "output", lines: ["already at root — nowhere higher to go"] };
    }
    const route = ROUTE_TARGETS[target.toLowerCase()];
    if (route === "/") {
      return { type: "output", lines: ["already at /"] };
    }
    if (route) {
      return { type: "navigate", href: route, lines: [`cd ${target} -> opening ${route} ...`] };
    }
    return { type: "output", lines: [`cd: ${target}: No such file or directory`] };
  }

  if (cmd === "mkdir") {
    if (!argText) return { type: "output", lines: ["mkdir: missing operand"] };
    return {
      type: "output",
      lines: [`mkdir: cannot create directory '${argText}': Read-only file system`],
    };
  }

  if (cmd === "touch") {
    if (!argText) return { type: "output", lines: ["touch: missing file operand"] };
    return {
      type: "output",
      lines: [`touch: cannot touch '${argText}': Read-only file system`],
    };
  }

  if (cmd === "cat") {
    const file = args[0]?.toLowerCase();
    if (!file) return { type: "output", lines: ["cat: missing file operand"] };
    if (file === ".secrets") {
      return { type: "output", lines: ["cat: .secrets: Permission denied"] };
    }
    if (file === "readme.md") {
      return {
        type: "output",
        lines: [
          `# ${profile.name}`,
          profile.tagline,
          'tip: run "about" to open the full IDE explorer.',
        ],
      };
    }
    if (file === "resume.pdf") {
      return {
        type: "output",
        lines: ['binary file (PDF) — run "resume" to view or download'],
      };
    }
    return { type: "output", lines: [`cat: ${args[0]}: No such file or directory`] };
  }

  if (cmd === "rm") {
    if (isRootWipeCmd(lower)) {
      return {
        type: "output",
        lines: ["rm: cannot remove '/': Permission denied"],
      };
    }
    return {
      type: "output",
      lines: ["rm: read-only file system (Permission denied)"],
    };
  }

  if (cmd === "sudo") {
    const rest = args.join(" ").toLowerCase();
    if (isRootWipeCmd(rest)) {
      return { type: "wipe", lines: WIPE_LOG };
    }
    if (rest === "cat .secrets") {
      return { type: "output", lines: ["nice try — still encrypted."] };
    }
    return {
      type: "output",
      lines: ["guest is not in the sudoers file. This incident will be reported."],
    };
  }

  if (cmd === "uname") {
    return {
      type: "output",
      lines: [
        args.includes("-a")
          ? "Linux bratislava 6.12.0-rust #1 SMP x86_64 GNU/Linux"
          : "Linux",
      ],
    };
  }

  if (cmd === "neofetch" || cmd === "fastfetch") {
    return {
      type: "output",
      lines: [
        `guest@bratislava`,
        "----------------",
        "OS    : Dual-boot Linux / macOS",
        "Shell : zsh (portfolio-sh)",
        "Langs : Rust, TypeScript, C, Python",
        "Theme : GitHub Dark (#0d1117 / #f78166)",
      ],
    };
  }

  if (cmd === "history") {
    if (history.length === 0) return { type: "output", lines: ["(empty)"] };
    return {
      type: "output",
      lines: history.map((item, idx) => `  ${idx + 1}  ${item}`),
    };
  }

  if (cmd === "vim" || cmd === "vi" || cmd === "nano") {
    return { type: "output", lines: ["hint: :q! (you're safe here)"] };
  }

  if (cmd === "achievements" || cmd === "trophies") {
    const unlocked = new Set(getUnlockedAchievements());
    return {
      type: "output",
      lines: [
        `achievements (${unlocked.size}/${ACHIEVEMENTS.length}):`,
        ...ACHIEVEMENTS.map((a) =>
          unlocked.has(a.id)
            ? `  [x] ${a.title} — ${a.description}`
            : `  [ ] ???`
        ),
      ],
    };
  }

  if (cmd === "hack") {
    const target = args[0]?.trim();
    if (!target) {
      return { type: "output", lines: ["usage: hack <file>"] };
    }
    const cleanTarget = target.replace(/^\.\//, "").toLowerCase();
    if (cleanTarget === ".secrets") {
      return { type: "hack", lines: ["initializing decryption for .secrets ..."] };
    }
    return {
      type: "output",
      lines: [`hack: '${target}': target is not encrypted or invalid`],
    };
  }

  if (cmd === "hollow" || cmd === "knight" || cmd === "hornet") {
    const quote = HOLLOW_LINES[hollowCount % HOLLOW_LINES.length];
    return { type: "output", lines: [quote] };
  }

  if (cmd === "metro" || cmd === "artyom") {
    return { type: "output", lines: ["If it's hostile, you kill it. — Metro 2033"] };
  }

  if (cmd === "coffee" || cmd === "tea") {
    return { type: "output", lines: ["HTTP 418 I'm a teapot"] };
  }

  if (cmd === "minecraft" || cmd === "mc") {
    return {
      type: "output",
      lines: [
        "minecraft: error: Java runtime (JRE 21+) not found in PATH",
        "hint: install OpenJDK before launching blocky worlds",
      ],
    };
  }

  return {
    type: "output",
    lines: [`command not found: ${cmd} (try "help")`],
  };
}
