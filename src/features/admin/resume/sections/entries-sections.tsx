"use client";

import type { NormalizedResumeDocument } from "@/features/resume/defaults";
import {
  AddButton,
  INPUT_CLS,
  ItemOrderActions,
  SectionCard,
  makeId,
  moveItem,
} from "../editor-primitives";

type SectionProps = {
  doc: NormalizedResumeDocument;
  onChange: (next: NormalizedResumeDocument) => void;
};

export function EducationSection({ doc, onChange }: SectionProps) {
  const update = (idx: number, patch: Partial<NormalizedResumeDocument["education"][number]>) => {
    const next = [...doc.education];
    next[idx] = { ...next[idx], ...patch };
    onChange({ ...doc, education: next });
  };

  return (
    <SectionCard
      title="Education"
      count={doc.education.length}
      action={
        <AddButton
          onClick={() =>
            onChange({
              ...doc,
              education: [
                ...doc.education,
                {
                  id: makeId("edu"),
                  institution: "",
                  degree: "",
                  location: "",
                  period: "",
                  details: "",
                },
              ],
            })
          }
        />
      }
    >
      {doc.education.map((ed, idx) => (
        <div
          key={ed.id}
          className="border-border/70 bg-surface/50 space-y-2 rounded-lg border p-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-fg-muted truncate text-[11px]">
              {ed.institution || `Education #${idx + 1}`}
            </span>
            <ItemOrderActions
              index={idx}
              total={doc.education.length}
              onMove={(dir) =>
                onChange({ ...doc, education: moveItem(doc.education, idx, dir) })
              }
              onDelete={() =>
                onChange({
                  ...doc,
                  education: doc.education.filter((_, i) => i !== idx),
                })
              }
            />
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              placeholder="Institution"
              value={ed.institution}
              onChange={(e) => update(idx, { institution: e.target.value })}
              className={INPUT_CLS}
            />
            <input
              placeholder="Period"
              value={ed.period}
              onChange={(e) => update(idx, { period: e.target.value })}
              className={INPUT_CLS}
            />
            <input
              placeholder="Degree"
              value={ed.degree}
              onChange={(e) => update(idx, { degree: e.target.value })}
              className={INPUT_CLS}
            />
            <input
              placeholder="Location"
              value={ed.location}
              onChange={(e) => update(idx, { location: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <textarea
            rows={2}
            placeholder="Coursework / details"
            value={ed.details}
            onChange={(e) => update(idx, { details: e.target.value })}
            className={INPUT_CLS}
          />
        </div>
      ))}
    </SectionCard>
  );
}

export function ExperienceSection({ doc, onChange }: SectionProps) {
  const update = (idx: number, patch: Partial<NormalizedResumeDocument["experience"][number]>) => {
    const next = [...doc.experience];
    next[idx] = { ...next[idx], ...patch };
    onChange({ ...doc, experience: next });
  };

  return (
    <SectionCard
      title="Experience"
      count={doc.experience.length}
      action={
        <AddButton
          onClick={() =>
            onChange({
              ...doc,
              experience: [
                ...doc.experience,
                {
                  id: makeId("exp"),
                  company: "",
                  role: "",
                  location: "",
                  period: "",
                  bullets: [""],
                },
              ],
            })
          }
        />
      }
    >
      {doc.experience.map((exp, idx) => (
        <div
          key={exp.id}
          className="border-border/70 bg-surface/50 space-y-2 rounded-lg border p-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-fg-muted truncate text-[11px]">
              {exp.company || `Experience #${idx + 1}`}
            </span>
            <ItemOrderActions
              index={idx}
              total={doc.experience.length}
              onMove={(dir) =>
                onChange({ ...doc, experience: moveItem(doc.experience, idx, dir) })
              }
              onDelete={() =>
                onChange({
                  ...doc,
                  experience: doc.experience.filter((_, i) => i !== idx),
                })
              }
            />
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              placeholder="Company"
              value={exp.company}
              onChange={(e) => update(idx, { company: e.target.value })}
              className={INPUT_CLS}
            />
            <input
              placeholder="Period"
              value={exp.period}
              onChange={(e) => update(idx, { period: e.target.value })}
              className={INPUT_CLS}
            />
            <input
              placeholder="Role"
              value={exp.role}
              onChange={(e) => update(idx, { role: e.target.value })}
              className={INPUT_CLS}
            />
            <input
              placeholder="Location"
              value={exp.location}
              onChange={(e) => update(idx, { location: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className="text-fg-subtle mb-1 block text-[10px]">
              Bullets (one per line)
            </label>
            <textarea
              rows={4}
              value={exp.bullets.join("\n")}
              onChange={(e) => update(idx, { bullets: e.target.value.split("\n") })}
              className={INPUT_CLS}
            />
          </div>
        </div>
      ))}
    </SectionCard>
  );
}

export function ProjectsSection({ doc, onChange }: SectionProps) {
  const update = (idx: number, patch: Partial<NormalizedResumeDocument["projects"][number]>) => {
    const next = [...doc.projects];
    next[idx] = { ...next[idx], ...patch };
    onChange({ ...doc, projects: next });
  };

  return (
    <SectionCard
      title="Projects"
      count={doc.projects.length}
      action={
        <AddButton
          onClick={() =>
            onChange({
              ...doc,
              projects: [
                ...doc.projects,
                {
                  id: makeId("proj"),
                  name: "",
                  period: "",
                  stack: [],
                  url: "",
                  bullets: [""],
                },
              ],
            })
          }
        />
      }
    >
      {doc.projects.map((proj, idx) => (
        <div
          key={proj.id}
          className="border-border/70 bg-surface/50 space-y-2 rounded-lg border p-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-fg-muted truncate text-[11px]">
              {proj.name || `Project #${idx + 1}`}
            </span>
            <ItemOrderActions
              index={idx}
              total={doc.projects.length}
              onMove={(dir) =>
                onChange({ ...doc, projects: moveItem(doc.projects, idx, dir) })
              }
              onDelete={() =>
                onChange({
                  ...doc,
                  projects: doc.projects.filter((_, i) => i !== idx),
                })
              }
            />
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              placeholder="Project name"
              value={proj.name}
              onChange={(e) => update(idx, { name: e.target.value })}
              className={INPUT_CLS}
            />
            <input
              placeholder="Period"
              value={proj.period}
              onChange={(e) => update(idx, { period: e.target.value })}
              className={INPUT_CLS}
            />
            <input
              placeholder="URL (GitHub / live)"
              value={proj.url ?? ""}
              onChange={(e) => update(idx, { url: e.target.value })}
              className={INPUT_CLS}
            />
            <input
              placeholder="Tech stack (comma-separated)"
              value={proj.stack.join(", ")}
              onChange={(e) =>
                update(idx, {
                  stack: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className="text-fg-subtle mb-1 block text-[10px]">
              Bullets (one per line)
            </label>
            <textarea
              rows={3}
              value={proj.bullets.join("\n")}
              onChange={(e) => update(idx, { bullets: e.target.value.split("\n") })}
              className={INPUT_CLS}
            />
          </div>
        </div>
      ))}
    </SectionCard>
  );
}
