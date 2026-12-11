import type { PublicProfile } from "@/lib/content";
import type { TimelineEntry } from "@/features/home/data";

function esc(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

export function generateProfileRust(profile: PublicProfile): string {
  const langs = profile.languages
    .map((l) => `        ("${esc(l.name)}", "${esc(l.level)}"),`)
    .join("\n");

  return `/// ${profile.name} — ${profile.role}

#[derive(Debug)]
pub struct Engineer {
    pub name: &'static str,
    pub role: &'static str,
    pub location: &'static str,
    pub current_work: &'static str,
    pub education: &'static str,
    pub email: &'static str,
    pub github: &'static str,
    pub languages: &'static [(&'static str, &'static str)],
}

pub const MAKSYM: Engineer = Engineer {
    name: "${esc(profile.name)}",
    role: "${esc(profile.role)}",
    location: "${esc(profile.location)}",
    current_work: "${esc(profile.currentWork)}",
    education: "${esc(profile.currentStudy)}",
    email: "${esc(profile.email)}",
    github: "${esc(profile.links.github)}",
    languages: &[
${langs}
    ],
};

impl Engineer {
    /// Core engineering summary
    pub fn summary(&self) -> &'static str {
        "${esc(profile.summary)}"
    }

    pub fn focus_areas(&self) -> &'static [&'static str] {
        &[
            "Rust (async Tokio / bare-metal no_std)",
            "Linux internals (D-Bus, AT-SPI2, IPC)",
            "Binary protocols & IoT data pipelines",
            "PostgreSQL, Redis & high-throughput APIs",
        ]
    }
}
`;
}

export function generateStackToml(profile: PublicProfile): string {
  const blocks = profile.skillGroups.map((group) => {
    const lines = group.items
      .map((item) => {
        const key = item.name.includes(" ") || item.name.includes("/")
          ? `"${esc(item.name)}"`
          : item.name;
        return `${key} = "${esc(item.note)}"`;
      })
      .join("\n");
    return `[${group.section}]\n${lines}`;
  });

  return `# Tech Stack Configuration — ${profile.name}

${blocks.join("\n\n")}
`;
}

export function generateTimelineLog(entries: TimelineEntry[]): string {
  return entries
    .map((entry) => {
      const refPart = entry.ref ? ` (${entry.ref})` : "";
      const bullets = entry.highlights
        .map((h) => `|   - ${h}`)
        .join("\n");
      const stackLine =
        entry.stack.length > 0 ? `|   stack: ${entry.stack.join(", ")}` : "";

      return [
        `* commit ${entry.hash}${refPart}`,
        `| Date:   ${entry.period}`,
        `| Role:   ${entry.title} — ${entry.org}`,
        `|`,
        `|   ${entry.summary}`,
        bullets,
        stackLine,
        `|`,
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");
}

export function resolveGeneratedContent(
  slug: string,
  profile: PublicProfile,
  timeline: TimelineEntry[]
): string | null {
  if (slug === "work/profile.rs") return generateProfileRust(profile);
  if (slug === "work/stack.toml") return generateStackToml(profile);
  if (slug === "work/timeline.log") return generateTimelineLog(timeline);
  return null;
}
