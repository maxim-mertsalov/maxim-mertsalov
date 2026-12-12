import type {
  ProjectRow,
  ResumeEducationItem,
  ResumeExperienceItem,
  ResumeProjectItem,
  ResumeSkillCategory,
  SiteProfileRow,
  SpokenLanguage,
  TimelineEntryRow,
} from "@/db/schema";
import {
  normalizeResumeDocument,
  type NormalizedResumeDocument,
} from "./defaults";

export type DiffCategory =
  | "basics"
  | "languages"
  | "skills"
  | "education"
  | "experience"
  | "projects";

export type ResumeDiffItem = {
  id: string;
  category: DiffCategory;
  label: string;
  kind: "changed" | "added";
  currentText: string;
  incomingText: string;
  currentValue: unknown;
  incomingValue: unknown;
  editableField: "string" | "bullets" | "none";
};

export type ResumeDiffDecision = {
  choice: "keep" | "incoming" | "custom";
  customText?: string;
};

export type ResumeDiffResult = {
  items: ResumeDiffItem[];
  unchangedCount: number;
};

export type SiteSnapshot = {
  profile: SiteProfileRow | null;
  timeline: TimelineEntryRow[];
  projects: ProjectRow[];
};

function normText(s: string | undefined | null): string {
  return (s ?? "").trim().replace(/\r\n/g, "\n");
}

function formatBullets(lines: string[]): string {
  return lines.map((line) => line.trim()).filter(Boolean).join("\n");
}

function parseBullets(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.replace(/^[•\-*]\s*/, "").trim())
    .filter(Boolean);
}

function formatSkills(groups: ResumeSkillCategory[]): string {
  return groups.map((g) => `${g.title}: ${g.items.join(", ")}`).join("\n");
}

function formatLanguages(langs: SpokenLanguage[]): string {
  return langs.map((l) => `${l.name} (${l.level})`).join(", ");
}

function formatProjectSummary(p: ResumeProjectItem): string {
  const header = `${p.name} [${p.period}]`;
  const stack = p.stack.length > 0 ? `Stack: ${p.stack.join(", ")}` : "";
  const bullets = p.bullets.map((b) => `• ${b}`).join("\n");
  return [header, stack, bullets].filter(Boolean).join("\n");
}

function formatExperienceSummary(e: ResumeExperienceItem): string {
  const header = `${e.company} — ${e.role} (${e.period})`;
  const bullets = e.bullets.map((b) => `• ${b}`).join("\n");
  return [header, bullets].filter(Boolean).join("\n");
}

export function buildSiteResumeDiff(
  rawDoc: NormalizedResumeDocument,
  site: SiteSnapshot
): ResumeDiffResult {
  const doc = normalizeResumeDocument(rawDoc);
  const items: ResumeDiffItem[] = [];
  let unchangedCount = 0;

  if (site.profile) {
    const p = site.profile;
    const basicPairs: {
      key: keyof NormalizedResumeDocument["basics"];
      label: string;
      incoming: string;
    }[] = [
      { key: "name", label: "Basics · Name", incoming: p.name },
      { key: "email", label: "Basics · Email", incoming: p.email },
      { key: "phone", label: "Basics · Phone", incoming: p.phone },
      { key: "location", label: "Basics · Location", incoming: p.location },
      { key: "github", label: "Basics · GitHub", incoming: p.links.github },
      { key: "linkedin", label: "Basics · LinkedIn", incoming: p.links.linkedin },
      { key: "summary", label: "Basics · Summary", incoming: p.summary },
    ];

    for (const pair of basicPairs) {
      const curr = normText(doc.basics[pair.key]);
      const next = normText(pair.incoming);
      if (!next) continue;
      if (curr === next) {
        unchangedCount++;
      } else {
        items.push({
          id: `basics.${pair.key}`,
          category: "basics",
          label: pair.label,
          kind: curr ? "changed" : "added",
          currentText: curr || "(empty)",
          incomingText: next,
          currentValue: curr,
          incomingValue: next,
          editableField: "string",
        });
      }
    }

    if (p.avatarUrl && normText(doc.basics.avatarUrl) !== normText(p.avatarUrl)) {
      items.push({
        id: "basics.avatarUrl",
        category: "basics",
        label: "Basics · Avatar URL",
        kind: doc.basics.avatarUrl ? "changed" : "added",
        currentText: doc.basics.avatarUrl || "(none)",
        incomingText: p.avatarUrl,
        currentValue: doc.basics.avatarUrl ?? "",
        incomingValue: p.avatarUrl,
        editableField: "string",
      });
    } else if (p.avatarUrl) {
      unchangedCount++;
    }

    if (p.languages.length > 0) {
      const currLangs = formatLanguages(doc.languages);
      const nextLangs = formatLanguages(p.languages);
      if (currLangs === nextLangs) {
        unchangedCount++;
      } else {
        items.push({
          id: "languages",
          category: "languages",
          label: "Languages",
          kind: doc.languages.length > 0 ? "changed" : "added",
          currentText: currLangs || "(empty)",
          incomingText: nextLangs,
          currentValue: doc.languages,
          incomingValue: p.languages,
          editableField: "none",
        });
      }
    }

    if (p.skillGroups.length > 0) {
      const incomingSkills: ResumeSkillCategory[] = p.skillGroups.map((g) => ({
        id: g.section,
        title: g.label
          .split(" ")
          .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
          .join(" "),
        items: g.items.map((i) => i.name),
      }));

      const currSkills = formatSkills(doc.skills);
      const nextSkills = formatSkills(incomingSkills);
      if (currSkills === nextSkills) {
        unchangedCount++;
      } else {
        items.push({
          id: "skills",
          category: "skills",
          label: "Skills Matrix",
          kind: doc.skills.length > 0 ? "changed" : "added",
          currentText: currSkills || "(empty)",
          incomingText: nextSkills,
          currentValue: doc.skills,
          incomingValue: incomingSkills,
          editableField: "none",
        });
      }
    }
  }

  // Timeline work/education entries flagged showInResume
  const resumeTimeline = site.timeline.filter((entry) => entry.showInResume);
  for (const entry of resumeTimeline) {
    if (entry.kind === "work") {
      const existing = doc.experience.find(
        (e) =>
          e.id === entry.slug ||
          e.company.toLowerCase() === entry.org.toLowerCase()
      );
      const incomingItem: ResumeExperienceItem = {
        id: existing?.id ?? entry.slug,
        company: entry.org,
        role: entry.title,
        location: existing?.location || site.profile?.location || "Bratislava, Slovakia",
        period: entry.period,
        bullets: entry.highlights.length > 0 ? entry.highlights : [entry.summary],
      };

      if (!existing) {
        items.push({
          id: `experience:${entry.slug}`,
          category: "experience",
          label: `Experience · ${entry.org}`,
          kind: "added",
          currentText: "(not in resume)",
          incomingText: formatExperienceSummary(incomingItem),
          currentValue: null,
          incomingValue: incomingItem,
          editableField: "bullets",
        });
      } else {
        const currStr = formatExperienceSummary(existing);
        const nextStr = formatExperienceSummary(incomingItem);
        if (currStr === nextStr) {
          unchangedCount++;
        } else {
          items.push({
            id: `experience:${existing.id}`,
            category: "experience",
            label: `Experience · ${existing.company}`,
            kind: "changed",
            currentText: currStr,
            incomingText: nextStr,
            currentValue: existing,
            incomingValue: incomingItem,
            editableField: "bullets",
          });
        }
      }
    } else if (entry.kind === "education") {
      const existing = doc.education.find(
        (ed) =>
          ed.id === entry.slug ||
          ed.institution.toLowerCase().includes(entry.org.toLowerCase()) ||
          entry.org.toLowerCase().includes(ed.institution.toLowerCase())
      );
      const incomingEdu: ResumeEducationItem = {
        id: existing?.id ?? entry.slug,
        institution: existing?.institution || entry.org,
        degree: entry.title,
        location: existing?.location || site.profile?.location || "Bratislava, Slovakia",
        period: entry.period,
        details: entry.summary,
      };

      if (!existing) {
        items.push({
          id: `education:${entry.slug}`,
          category: "education",
          label: `Education · ${entry.org}`,
          kind: "added",
          currentText: "(not in resume)",
          incomingText: `${incomingEdu.institution} — ${incomingEdu.degree} (${incomingEdu.period})\n${incomingEdu.details}`,
          currentValue: null,
          incomingValue: incomingEdu,
          editableField: "string",
        });
      } else {
        const currText = `${existing.institution} — ${existing.degree} (${existing.period})\n${existing.details}`;
        const nextText = `${incomingEdu.institution} — ${incomingEdu.degree} (${incomingEdu.period})\n${incomingEdu.details}`;
        if (normText(currText) === normText(nextText)) {
          unchangedCount++;
        } else {
          items.push({
            id: `education:${existing.id}`,
            category: "education",
            label: `Education · ${existing.institution}`,
            kind: "changed",
            currentText: currText,
            incomingText: nextText,
            currentValue: existing,
            incomingValue: incomingEdu,
            editableField: "string",
          });
        }
      }
    }
  }

  // Projects: check projects that have resumeBullets or are already linked in resume
  const linkedSlugs = new Set(
    doc.projects.map((p) => p.projectSlug).filter((s): s is string => Boolean(s))
  );

  for (const proj of site.projects) {
    if (!proj.visible) continue;
    const isLinked = linkedSlugs.has(proj.slug);
    const hasBullets = proj.resumeBullets && proj.resumeBullets.length > 0;
    if (!isLinked && !hasBullets) continue;

    const existing = doc.projects.find((p) => p.projectSlug === proj.slug);
    const incomingProj: ResumeProjectItem = {
      id: existing?.id ?? proj.slug,
      projectSlug: proj.slug,
      name:
        existing?.name ??
        (proj.titlePrefix ? `${proj.titlePrefix} ${proj.title}` : proj.title),
      period: proj.period || existing?.period || "",
      stack: proj.stack.length > 0 ? proj.stack : existing?.stack ?? [],
      url: proj.repoUrl ?? proj.liveUrl ?? existing?.url,
      bullets: hasBullets ? proj.resumeBullets : existing?.bullets ?? [proj.summary],
    };

    if (!existing) {
      items.push({
        id: `project:${proj.slug}`,
        category: "projects",
        label: `Project · ${incomingProj.name}`,
        kind: "added",
        currentText: "(not in resume)",
        incomingText: formatProjectSummary(incomingProj),
        currentValue: null,
        incomingValue: incomingProj,
        editableField: "bullets",
      });
    } else {
      const currStr = formatProjectSummary(existing);
      const nextStr = formatProjectSummary(incomingProj);
      if (currStr === nextStr) {
        unchangedCount++;
      } else {
        items.push({
          id: `project:${proj.slug}`,
          category: "projects",
          label: `Project · ${existing.name}`,
          kind: "changed",
          currentText: currStr,
          incomingText: nextStr,
          currentValue: existing,
          incomingValue: incomingProj,
          editableField: "bullets",
        });
      }
    }
  }

  return { items, unchangedCount };
}

export function applyResumeDiffSelections(
  rawDoc: NormalizedResumeDocument,
  items: ResumeDiffItem[],
  decisions: Record<string, ResumeDiffDecision>
): NormalizedResumeDocument {
  const next = structuredClone(normalizeResumeDocument(rawDoc));

  for (const item of items) {
    const decision = decisions[item.id];
    if (!decision || decision.choice === "keep") continue;

    if (item.category === "basics") {
      const field = item.id.replace("basics.", "") as keyof NormalizedResumeDocument["basics"];
      const val =
        decision.choice === "custom"
          ? (decision.customText ?? "").trim()
          : String(item.incomingValue ?? "");
      next.basics[field] = val;
      continue;
    }

    if (item.id === "languages") {
      next.languages = structuredClone(item.incomingValue as SpokenLanguage[]);
      continue;
    }

    if (item.id === "skills") {
      next.skills = structuredClone(item.incomingValue as ResumeSkillCategory[]);
      continue;
    }

    if (item.category === "experience") {
      const incoming = structuredClone(item.incomingValue as ResumeExperienceItem);
      if (decision.choice === "custom" && decision.customText !== undefined) {
        incoming.bullets = parseBullets(decision.customText);
      }
      const idx = next.experience.findIndex((e) => e.id === incoming.id);
      if (idx >= 0) {
        next.experience[idx] = incoming;
      } else {
        next.experience.push(incoming);
      }
      continue;
    }

    if (item.category === "education") {
      const incoming = structuredClone(item.incomingValue as ResumeEducationItem);
      if (decision.choice === "custom" && decision.customText !== undefined) {
        incoming.details = decision.customText.trim();
      }
      const idx = next.education.findIndex((ed) => ed.id === incoming.id);
      if (idx >= 0) {
        next.education[idx] = incoming;
      } else {
        next.education.push(incoming);
      }
      continue;
    }

    if (item.category === "projects") {
      const incoming = structuredClone(item.incomingValue as ResumeProjectItem);
      if (decision.choice === "custom" && decision.customText !== undefined) {
        incoming.bullets = parseBullets(decision.customText);
      }
      const idx = next.projects.findIndex(
        (p) =>
          (p.projectSlug && p.projectSlug === incoming.projectSlug) ||
          p.id === incoming.id
      );
      if (idx >= 0) {
        next.projects[idx] = incoming;
      } else {
        next.projects.push(incoming);
      }
    }
  }

  return next;
}

export function getEditableSeedText(item: ResumeDiffItem): string {
  if (item.editableField === "string") {
    if (item.category === "education") {
      const incoming = item.incomingValue as ResumeEducationItem;
      return incoming.details ?? "";
    }
    return String(item.incomingValue ?? "");
  }
  if (item.editableField === "bullets") {
    const val = item.incomingValue as { bullets?: string[] } | null;
    return formatBullets(val?.bullets ?? []);
  }
  return item.incomingText;
}
