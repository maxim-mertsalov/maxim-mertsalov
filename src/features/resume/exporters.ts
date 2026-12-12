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
    .replace(/<\/p>\s*<p[^>]*>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function rgbaToHex(color: string | undefined): string | null {
  if (!color) return null;
  if (/^#[0-9a-fA-F]{6}$/.test(color.trim())) return color.trim();
  const match = color.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (!match) return null;
  const toHex = (n: string) =>
    Math.max(0, Math.min(255, Number(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(match[1])}${toHex(match[2])}${toHex(match[3])}`;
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

type RxUrlField = { href?: string; url?: string } | string | undefined;

type RxSectionItem = {
  id?: string;
  hidden?: boolean;
  name?: string;
  network?: string;
  company?: string;
  position?: string;
  institution?: string;
  school?: string;
  degree?: string;
  area?: string;
  studyType?: string;
  location?: string;
  date?: string;
  period?: string;
  summary?: string;
  description?: string;
  language?: string;
  fluency?: string;
  keywords?: string[];
  url?: RxUrlField;
  website?: RxUrlField;
};

type RxCustomField = {
  icon?: string;
  text?: string;
  link?: string;
};

function extractRxUrl(field: RxUrlField): string {
  if (!field) return "";
  if (typeof field === "string") return field;
  return field.url ?? field.href ?? "";
}

function extractBulletsFromHtml(html: string | undefined): string[] {
  if (!html) return [];
  const liMatches = Array.from(html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi));
  if (liMatches.length > 0) {
    return liMatches.map((m) => stripHtml(m[1])).filter(Boolean);
  }
  return stripHtml(html)
    .split("\n")
    .map((line) => line.replace(/^[•\-*]\s*/, "").trim())
    .filter(Boolean);
}

function parseProjectHtml(
  html: string | undefined,
  keywords?: string[]
): { stack: string[]; bullets: string[] } {
  let stack = keywords && keywords.length > 0 ? [...keywords] : [];
  if (!html) return { stack, bullets: [] };

  const stackMatch = html.match(
    /<p[^>]*>[\s\S]*?Tech\s*Stack\s*:?\s*<\/strong>\s*:?\s*([\s\S]*?)<\/p>/i
  );
  if (stack.length === 0 && stackMatch) {
    stack = stripHtml(stackMatch[1])
      .replace(/^:\s*/, "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  const bullets = extractBulletsFromHtml(html).filter(
    (line) => !/^tech\s*stack\s*:/i.test(line)
  );
  return { stack, bullets };
}

function parseLanguageItem(item: RxSectionItem): { name: string; level: string } {
  const rawName = (item.language ?? item.name ?? "").trim();
  const explicitLevel = (item.fluency ?? item.description ?? "").trim();
  if (explicitLevel) return { name: rawName, level: explicitLevel };

  const parenMatch = rawName.match(/^(.+?)\s*\(([^)]+)\)$/);
  if (parenMatch) {
    return { name: parenMatch[1].trim(), level: parenMatch[2].trim() };
  }
  return { name: rawName, level: "" };
}

/**
 * Parses our native ResumeDocument JSON as well as Reactive Resume (RxResume v4 & v5) exports.
 */
export function parseImportedResumeJson(
  rawJson: unknown,
  fallback: NormalizedResumeDocument
): NormalizedResumeDocument {
  if (!rawJson || typeof rawJson !== "object") {
    throw new Error("Invalid JSON root object");
  }

  const obj = rawJson as Record<string, unknown>;

  if (obj.basics && Array.isArray(obj.experience) && Array.isArray(obj.projects)) {
    return normalizeResumeDocument(obj as unknown as ResumeDocument);
  }

  if (obj.basics && obj.sections && typeof obj.sections === "object") {
    const b = obj.basics as Record<string, unknown>;
    const picture = (obj.picture as { url?: string; hidden?: boolean } | undefined) ?? {};
    const topSummary = obj.summary as { content?: string } | undefined;
    const sections = obj.sections as Record<
      string,
      { content?: string; hidden?: boolean; columns?: number; items?: RxSectionItem[] }
    >;
    const meta = obj.metadata as
      | {
          page?: { marginX?: number; gapY?: number };
          design?: { colors?: { primary?: string } };
          typography?: { body?: { fontSize?: number; lineHeight?: number } };
        }
      | undefined;

    const customFields = Array.isArray(b.customFields)
      ? (b.customFields as RxCustomField[])
      : [];
    const findCustomLink = (needle: string) =>
      customFields.find(
        (f) =>
          (f.icon ?? "").toLowerCase().includes(needle) ||
          (f.link ?? "").toLowerCase().includes(needle)
      )?.link ?? "";

    const profiles = sections.profiles?.items ?? [];
    const findProfile = (network: string) => {
      const match = profiles.find(
        (p) =>
          (p.network ?? p.name ?? "").toLowerCase().includes(network) ||
          extractRxUrl(p.website ?? p.url).toLowerCase().includes(network)
      );
      return match ? extractRxUrl(match.website ?? match.url) : "";
    };

    const visibleItems = (sec?: { items?: RxSectionItem[] }) =>
      (sec?.items ?? []).filter((i) => !i.hidden);

    const summaryText = stripHtml(topSummary?.content ?? sections.summary?.content);
    const accent =
      rgbaToHex(meta?.design?.colors?.primary) ?? fallback.settings.accentColor;

    const imported: ResumeDocument = {
      basics: {
        name: String(b.name ?? fallback.basics.name),
        headline: String(b.headline ?? fallback.basics.headline),
        email: String(b.email ?? fallback.basics.email),
        phone: String(b.phone ?? fallback.basics.phone),
        location: String(b.location ?? fallback.basics.location),
        website:
          extractRxUrl((b.website ?? b.url) as RxUrlField) || fallback.basics.website,
        github: findCustomLink("github") || findProfile("github") || fallback.basics.github,
        linkedin:
          findCustomLink("linkedin") || findProfile("linkedin") || fallback.basics.linkedin,
        avatarUrl: picture.url || fallback.basics.avatarUrl,
        summary: summaryText || fallback.basics.summary,
      },
      languages: visibleItems(sections.languages).map(parseLanguageItem),
      skills: visibleItems(sections.skills).map((item, idx) => ({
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
      education: visibleItems(sections.education).map((item, idx) => ({
        id: item.id ?? `edu-${idx}`,
        institution: item.school ?? item.institution ?? "",
        degree:
          item.degree ||
          [item.studyType, item.area].filter(Boolean).join(" in "),
        location: item.location ?? "",
        period: item.period ?? item.date ?? "",
        details: stripHtml(item.description ?? item.summary),
      })),
      experience: visibleItems(sections.experience).map((item, idx) => ({
        id: item.id ?? `exp-${idx}`,
        company: item.company ?? "",
        role: item.position ?? "",
        location: item.location ?? "",
        period: item.period ?? item.date ?? "",
        bullets: extractBulletsFromHtml(item.description ?? item.summary),
      })),
      projects: visibleItems(sections.projects).map((item, idx) => {
        const parsedProj = parseProjectHtml(
          item.description ?? item.summary,
          item.keywords
        );
        return {
          id: item.id ?? `proj-${idx}`,
          name: item.name ?? "",
          period: item.period ?? item.date ?? "",
          stack: parsedProj.stack,
          url: extractRxUrl(item.website ?? item.url) || undefined,
          bullets: parsedProj.bullets,
        };
      }),
      customSections: [],
      settings: {
        ...fallback.settings,
        accentColor: accent,
        showAvatar:
          typeof picture.hidden === "boolean"
            ? !picture.hidden
            : fallback.settings.showAvatar,
        fontSize: meta?.typography?.body?.fontSize ?? fallback.settings.fontSize,
        lineHeight:
          meta?.typography?.body?.lineHeight ?? fallback.settings.lineHeight,
        pageMargin: meta?.page?.marginX
          ? Math.max(10, Math.min(48, Math.round(meta.page.marginX)))
          : fallback.settings.pageMargin,
      },
    };

    return normalizeResumeDocument(imported);
  }

  throw new Error(
    "Unrecognized resume JSON format. Expected native or RxResume JSON."
  );
}
