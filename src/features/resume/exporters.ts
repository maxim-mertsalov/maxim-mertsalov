import type { ResumeDocument } from "@/db/schema";
import {
  DEFAULT_SECTION_TITLES,
  normalizeResumeDocument,
  type NormalizedResumeDocument,
} from "./defaults";

function stripHtml(value: string | undefined): string {
  if (!value) return "";
  return value
    .replace(/<\/li>\s*<li>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .trim();
}

export function resumeToMarkdown(raw: ResumeDocument): string {
  const doc = normalizeResumeDocument(raw);
  const { basics, settings } = doc;
  const hidden = new Set(settings.hiddenSections);
  const lines: string[] = [];

  lines.push(`# ${basics.name}`);
  if (basics.headline) lines.push(`**${basics.headline}**`);
  lines.push("");

  const contacts = [
    basics.email && `Email: ${basics.email}`,
    basics.phone && `Phone: ${basics.phone}`,
    basics.location && `Location: ${basics.location}`,
    basics.website && `Website: ${basics.website}`,
    basics.github && `GitHub: ${basics.github}`,
    basics.linkedin && `LinkedIn: ${basics.linkedin}`,
  ].filter(Boolean);

  if (contacts.length > 0) {
    lines.push(contacts.join(" | "));
    lines.push("");
  }

  for (const key of settings.sectionOrder) {
    if (hidden.has(key)) continue;

    if (key === "summary" && basics.summary.trim()) {
      lines.push(`## ${settings.sectionTitles.summary ?? DEFAULT_SECTION_TITLES.summary}`);
      lines.push(basics.summary.trim());
      lines.push("");
      continue;
    }

    if (key === "languages" && doc.languages.length > 0) {
      lines.push(
        `## ${settings.sectionTitles.languages ?? DEFAULT_SECTION_TITLES.languages}`
      );
      lines.push(doc.languages.map((l) => `- **${l.name}:** ${l.level}`).join("\n"));
      lines.push("");
      continue;
    }

    if (key === "skills" && doc.skills.length > 0) {
      lines.push(`## ${settings.sectionTitles.skills ?? DEFAULT_SECTION_TITLES.skills}`);
      for (const group of doc.skills) {
        lines.push(`- **${group.title}:** ${group.items.join(", ")}`);
      }
      lines.push("");
      continue;
    }

    if (key === "education" && doc.education.length > 0) {
      lines.push(
        `## ${settings.sectionTitles.education ?? DEFAULT_SECTION_TITLES.education}`
      );
      for (const ed of doc.education) {
        lines.push(`### ${ed.institution} (${ed.period})`);
        lines.push(`*${ed.degree}*${ed.location ? ` · ${ed.location}` : ""}`);
        if (ed.details) lines.push(ed.details);
        lines.push("");
      }
      continue;
    }

    if (key === "experience" && doc.experience.length > 0) {
      lines.push(
        `## ${settings.sectionTitles.experience ?? DEFAULT_SECTION_TITLES.experience}`
      );
      for (const exp of doc.experience) {
        lines.push(`### ${exp.company} (${exp.period})`);
        lines.push(`*${exp.role}*${exp.location ? ` · ${exp.location}` : ""}`);
        for (const bullet of exp.bullets) {
          lines.push(`- ${bullet}`);
        }
        lines.push("");
      }
      continue;
    }

    if (key === "projects" && doc.projects.length > 0) {
      lines.push(
        `## ${settings.sectionTitles.projects ?? DEFAULT_SECTION_TITLES.projects}`
      );
      for (const proj of doc.projects) {
        const heading = proj.url ? `[${proj.name}](${proj.url})` : proj.name;
        lines.push(`### ${heading}${proj.period ? ` (${proj.period})` : ""}`);
        if (proj.stack.length > 0) {
          lines.push(`**Tech Stack:** ${proj.stack.join(", ")}`);
        }
        for (const bullet of proj.bullets) {
          lines.push(`- ${bullet}`);
        }
        lines.push("");
      }
      continue;
    }

    if (key.startsWith("custom:")) {
      const id = key.slice("custom:".length);
      const section = doc.customSections.find((s) => s.id === id);
      if (!section || section.items.length === 0) continue;
      lines.push(`## ${settings.sectionTitles[key] ?? section.title}`);
      for (const item of section.items) {
        const heading = item.url ? `[${item.title}](${item.url})` : item.title;
        lines.push(`### ${heading}${item.period ? ` (${item.period})` : ""}`);
        if (item.subtitle) lines.push(`*${item.subtitle}*`);
        if (item.description) lines.push(item.description);
        for (const bullet of item.bullets) {
          lines.push(`- ${bullet}`);
        }
        lines.push("");
      }
    }
  }

  return lines.join("\n").trim() + "\n";
}

type RxSectionItem = {
  id?: string;
  name?: string;
  company?: string;
  position?: string;
  institution?: string;
  area?: string;
  studyType?: string;
  location?: string;
  date?: string;
  summary?: string;
  description?: string;
  keywords?: string[];
  url?: { href?: string } | string;
};

/**
 * Parses either our native ResumeDocument JSON or an RxResume (Reactive Resume v4) JSON export.
 */
export function parseImportedResumeJson(
  rawJson: unknown,
  fallback: NormalizedResumeDocument
): NormalizedResumeDocument {
  if (!rawJson || typeof rawJson !== "object") {
    throw new Error("Invalid JSON root object");
  }

  const obj = rawJson as Record<string, unknown>;

  // Native format check
  if (obj.basics && Array.isArray(obj.experience) && Array.isArray(obj.projects)) {
    return normalizeResumeDocument(obj as unknown as ResumeDocument);
  }

  // Reactive Resume v4 format check (`basics` + `sections`)
  if (obj.basics && obj.sections && typeof obj.sections === "object") {
    const b = obj.basics as Record<string, unknown>;
    const sections = obj.sections as Record<
      string,
      { content?: string; items?: RxSectionItem[] }
    >;

    const extractUrl = (u: { href?: string } | string | undefined) =>
      typeof u === "string" ? u : u?.href ?? "";

    const extractBullets = (html: string | undefined): string[] =>
      stripHtml(html)
        .split("\n")
        .map((line) => line.replace(/^[•\-*]\s*/, "").trim())
        .filter(Boolean);

    const profiles = sections.profiles?.items ?? [];
    const findProfile = (network: string) =>
      extractUrl(
        profiles.find((p) =>
          (p.name ?? "").toLowerCase().includes(network)
        )?.url
      );

    const summaryText = stripHtml(sections.summary?.content);

    const imported: ResumeDocument = {
      basics: {
        name: String(b.name ?? fallback.basics.name),
        headline: String(b.headline ?? fallback.basics.headline),
        email: String(b.email ?? fallback.basics.email),
        phone: String(b.phone ?? fallback.basics.phone),
        location: String(b.location ?? fallback.basics.location),
        website: extractUrl(b.url as { href?: string } | string) || fallback.basics.website,
        github: findProfile("github") || fallback.basics.github,
        linkedin: findProfile("linkedin") || fallback.basics.linkedin,
        avatarUrl: fallback.basics.avatarUrl,
        summary: summaryText || fallback.basics.summary,
      },
      languages: (sections.languages?.items ?? []).map((item) => ({
        name: item.name ?? "",
        level: item.description ?? "",
      })),
      skills: (sections.skills?.items ?? []).map((item, idx) => ({
        id: item.id ?? `skill-${idx}`,
        title: item.name ?? "Skills",
        items:
          item.keywords && item.keywords.length > 0
            ? item.keywords
            : stripHtml(item.description)
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
      })),
      education: (sections.education?.items ?? []).map((item, idx) => ({
        id: item.id ?? `edu-${idx}`,
        institution: item.institution ?? "",
        degree: [item.studyType, item.area].filter(Boolean).join(" in "),
        location: item.location ?? "",
        period: item.date ?? "",
        details: stripHtml(item.summary),
      })),
      experience: (sections.experience?.items ?? []).map((item, idx) => ({
        id: item.id ?? `exp-${idx}`,
        company: item.company ?? "",
        role: item.position ?? "",
        location: item.location ?? "",
        period: item.date ?? "",
        bullets: extractBullets(item.summary),
      })),
      projects: (sections.projects?.items ?? []).map((item, idx) => ({
        id: item.id ?? `proj-${idx}`,
        name: item.name ?? "",
        period: item.date ?? "",
        stack: item.keywords ?? [],
        url: extractUrl(item.url) || undefined,
        bullets: extractBullets(item.summary),
      })),
      customSections: [],
      settings: fallback.settings,
    };

    return normalizeResumeDocument(imported);
  }

  throw new Error(
    "Unrecognized resume JSON format. Expected native or RxResume v4 JSON."
  );
}
