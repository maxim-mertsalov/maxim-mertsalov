"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import type { NormalizedResumeDocument } from "@/features/resume/defaults";

type Props = {
  doc: NormalizedResumeDocument;
  onChange: (next: NormalizedResumeDocument) => void;
  onNotify?: (tone: "saving" | "saved" | "error", msg: string) => void;
};

const INPUT_CLS =
  "border-border bg-bg text-fg placeholder:text-fg-subtle focus:border-blue w-full rounded-md border px-2.5 py-1.5 text-xs focus:outline-none";

function SectionCard({
  title,
  count,
  defaultOpen = false,
  action,
  children,
}: {
  title: string;
  count?: number;
  defaultOpen?: boolean;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-border bg-bg/60 rounded-xl border">
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="text-fg flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left text-xs"
        >
          {open ? (
            <ChevronDown className="text-fg-subtle h-3.5 w-3.5 shrink-0" />
          ) : (
            <ChevronRight className="text-fg-subtle h-3.5 w-3.5 shrink-0" />
          )}
          <span>{title}</span>
          {count !== undefined && (
            <span className="text-fg-subtle text-[10px]">({count})</span>
          )}
        </button>
        {action}
      </div>
      {open && (
        <div className="border-border/70 space-y-3 border-t p-3.5">{children}</div>
      )}
    </div>
  );
}

function moveItem<T>(arr: T[], idx: number, dir: -1 | 1): T[] {
  const target = idx + dir;
  if (target < 0 || target >= arr.length) return arr;
  const copy = [...arr];
  [copy[idx], copy[target]] = [copy[target], copy[idx]];
  return copy;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function ResumeContentEditor({ doc, onChange, onNotify }: Props) {
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const updateBasics = (
    field: keyof NormalizedResumeDocument["basics"],
    value: string
  ) => {
    onChange({
      ...doc,
      basics: { ...doc.basics, [field]: value },
    });
  };

  const uploadAvatar = async (file: File) => {
    setUploadingAvatar(true);
    onNotify?.("saving", "Uploading avatar...");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        onNotify?.("error", data.error ?? "Upload failed");
        return;
      }
      updateBasics("avatarUrl", data.url);
      onNotify?.("saved", "Avatar uploaded");
    } catch {
      onNotify?.("error", "Avatar upload error");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const addCustomSection = () => {
    const id = makeId("sec");
    const key = `custom:${id}`;
    onChange({
      ...doc,
      customSections: [
        ...doc.customSections,
        {
          id,
          title: "Certificates & Awards",
          items: [
            {
              id: makeId("item"),
              title: "New entry",
              subtitle: "",
              period: "",
              url: "",
              description: "",
              bullets: [],
            },
          ],
        },
      ],
      settings: {
        ...doc.settings,
        sectionOrder: [...doc.settings.sectionOrder, key],
        sectionTitles: {
          ...doc.settings.sectionTitles,
          [key]: "Certificates & Awards",
        },
      },
    });
  };

  const removeCustomSection = (id: string) => {
    const key = `custom:${id}`;
    onChange({
      ...doc,
      customSections: doc.customSections.filter((s) => s.id !== id),
      settings: {
        ...doc.settings,
        sectionOrder: doc.settings.sectionOrder.filter((k) => k !== key),
        hiddenSections: doc.settings.hiddenSections.filter((k) => k !== key),
      },
    });
  };

  return (
    <div className="space-y-3 text-xs">
      <SectionCard title="Basics & Summary" defaultOpen>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div>
            <label className="text-fg-subtle mb-1 block text-[11px]">Name</label>
            <input
              value={doc.basics.name}
              onChange={(e) => updateBasics("name", e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className="text-fg-subtle mb-1 block text-[11px]">Location</label>
            <input
              value={doc.basics.location}
              onChange={(e) => updateBasics("location", e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-fg-subtle mb-1 block text-[11px]">Headline</label>
            <input
              value={doc.basics.headline}
              onChange={(e) => updateBasics("headline", e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className="text-fg-subtle mb-1 block text-[11px]">Email</label>
            <input
              value={doc.basics.email}
              onChange={(e) => updateBasics("email", e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className="text-fg-subtle mb-1 block text-[11px]">Phone</label>
            <input
              value={doc.basics.phone}
              onChange={(e) => updateBasics("phone", e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className="text-fg-subtle mb-1 block text-[11px]">Website</label>
            <input
              value={doc.basics.website}
              onChange={(e) => updateBasics("website", e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className="text-fg-subtle mb-1 block text-[11px]">GitHub</label>
            <input
              value={doc.basics.github}
              onChange={(e) => updateBasics("github", e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-fg-subtle mb-1 block text-[11px]">LinkedIn</label>
            <input
              value={doc.basics.linkedin}
              onChange={(e) => updateBasics("linkedin", e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-fg-subtle mb-1 block text-[11px]">
              Avatar URL (https://...)
            </label>
            <div className="flex gap-2">
              <input
                value={doc.basics.avatarUrl ?? ""}
                onChange={(e) => updateBasics("avatarUrl", e.target.value)}
                placeholder="https://avatars.githubusercontent.com/..."
                className={INPUT_CLS}
              />
              <label className="border-border bg-surface text-fg-muted hover:text-fg inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] transition-colors">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploadingAvatar ? "..." : "upload"}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  disabled={uploadingAvatar}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void uploadAvatar(file);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="text-fg-subtle mb-1 block text-[11px]">Summary</label>
            <textarea
              rows={4}
              value={doc.basics.summary}
              onChange={(e) => updateBasics("summary", e.target.value)}
              className={INPUT_CLS}
            />
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="Languages"
        count={doc.languages.length}
        action={
          <button
            type="button"
            onClick={() =>
              onChange({
                ...doc,
                languages: [...doc.languages, { name: "", level: "" }],
              })
            }
            className="text-blue hover:underline inline-flex cursor-pointer items-center gap-1 text-[11px]"
          >
            <Plus className="h-3 w-3" />
            add
          </button>
        }
      >
        {doc.languages.map((lang, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <input
              placeholder="Language"
              value={lang.name}
              onChange={(e) => {
                const next = [...doc.languages];
                next[idx] = { ...lang, name: e.target.value };
                onChange({ ...doc, languages: next });
              }}
              className={INPUT_CLS}
            />
            <input
              placeholder="Level"
              value={lang.level}
              onChange={(e) => {
                const next = [...doc.languages];
                next[idx] = { ...lang, level: e.target.value };
                onChange({ ...doc, languages: next });
              }}
              className={INPUT_CLS}
            />
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...doc,
                  languages: doc.languages.filter((_, i) => i !== idx),
                })
              }
              className="text-fg-subtle hover:text-red cursor-pointer p-1"
              aria-label="Remove language"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </SectionCard>

      <SectionCard
        title="Skills"
        count={doc.skills.length}
        action={
          <button
            type="button"
            onClick={() =>
              onChange({
                ...doc,
                skills: [
                  ...doc.skills,
                  { id: makeId("skill"), title: "New Group", items: [] },
                ],
              })
            }
            className="text-blue hover:underline inline-flex cursor-pointer items-center gap-1 text-[11px]"
          >
            <Plus className="h-3 w-3" />
            add group
          </button>
        }
      >
        {doc.skills.map((group, idx) => (
          <div
            key={group.id}
            className="border-border/70 bg-surface/50 space-y-2 rounded-lg border p-3"
          >
            <div className="flex items-center gap-2">
              <input
                value={group.title}
                placeholder="Category title"
                onChange={(e) => {
                  const next = [...doc.skills];
                  next[idx] = { ...group, title: e.target.value };
                  onChange({ ...doc, skills: next });
                }}
                className={INPUT_CLS}
              />
              <button
                type="button"
                onClick={() =>
                  onChange({ ...doc, skills: moveItem(doc.skills, idx, -1) })
                }
                disabled={idx === 0}
                className="text-fg-subtle hover:text-fg cursor-pointer p-1 disabled:opacity-30"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onChange({ ...doc, skills: moveItem(doc.skills, idx, 1) })
                }
                disabled={idx === doc.skills.length - 1}
                className="text-fg-subtle hover:text-fg cursor-pointer p-1 disabled:opacity-30"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...doc,
                    skills: doc.skills.filter((_, i) => i !== idx),
                  })
                }
                className="text-fg-subtle hover:text-red cursor-pointer p-1"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <input
              value={group.items.join(", ")}
              placeholder="Comma-separated skills: Rust, Tokio, PostgreSQL"
              onChange={(e) => {
                const next = [...doc.skills];
                next[idx] = {
                  ...group,
                  items: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                };
                onChange({ ...doc, skills: next });
              }}
              className={INPUT_CLS}
            />
          </div>
        ))}
      </SectionCard>

      <SectionCard
        title="Education"
        count={doc.education.length}
        action={
          <button
            type="button"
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
            className="text-blue hover:underline inline-flex cursor-pointer items-center gap-1 text-[11px]"
          >
            <Plus className="h-3 w-3" />
            add
          </button>
        }
      >
        {doc.education.map((ed, idx) => (
          <div
            key={ed.id}
            className="border-border/70 bg-surface/50 space-y-2 rounded-lg border p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-fg-muted text-[11px]">
                {ed.institution || `Education #${idx + 1}`}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...doc,
                      education: moveItem(doc.education, idx, -1),
                    })
                  }
                  disabled={idx === 0}
                  className="text-fg-subtle hover:text-fg cursor-pointer p-1 disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...doc,
                      education: moveItem(doc.education, idx, 1),
                    })
                  }
                  disabled={idx === doc.education.length - 1}
                  className="text-fg-subtle hover:text-fg cursor-pointer p-1 disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...doc,
                      education: doc.education.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-fg-subtle hover:text-red cursor-pointer p-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                placeholder="Institution"
                value={ed.institution}
                onChange={(e) => {
                  const next = [...doc.education];
                  next[idx] = { ...ed, institution: e.target.value };
                  onChange({ ...doc, education: next });
                }}
                className={INPUT_CLS}
              />
              <input
                placeholder="Period"
                value={ed.period}
                onChange={(e) => {
                  const next = [...doc.education];
                  next[idx] = { ...ed, period: e.target.value };
                  onChange({ ...doc, education: next });
                }}
                className={INPUT_CLS}
              />
              <input
                placeholder="Degree"
                value={ed.degree}
                onChange={(e) => {
                  const next = [...doc.education];
                  next[idx] = { ...ed, degree: e.target.value };
                  onChange({ ...doc, education: next });
                }}
                className={INPUT_CLS}
              />
              <input
                placeholder="Location"
                value={ed.location}
                onChange={(e) => {
                  const next = [...doc.education];
                  next[idx] = { ...ed, location: e.target.value };
                  onChange({ ...doc, education: next });
                }}
                className={INPUT_CLS}
              />
            </div>
            <textarea
              rows={2}
              placeholder="Coursework / details"
              value={ed.details}
              onChange={(e) => {
                const next = [...doc.education];
                next[idx] = { ...ed, details: e.target.value };
                onChange({ ...doc, education: next });
              }}
              className={INPUT_CLS}
            />
          </div>
        ))}
      </SectionCard>

      <SectionCard
        title="Experience"
        count={doc.experience.length}
        action={
          <button
            type="button"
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
            className="text-blue hover:underline inline-flex cursor-pointer items-center gap-1 text-[11px]"
          >
            <Plus className="h-3 w-3" />
            add
          </button>
        }
      >
        {doc.experience.map((exp, idx) => (
          <div
            key={exp.id}
            className="border-border/70 bg-surface/50 space-y-2 rounded-lg border p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-fg-muted text-[11px]">
                {exp.company || `Experience #${idx + 1}`}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...doc,
                      experience: moveItem(doc.experience, idx, -1),
                    })
                  }
                  disabled={idx === 0}
                  className="text-fg-subtle hover:text-fg cursor-pointer p-1 disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...doc,
                      experience: moveItem(doc.experience, idx, 1),
                    })
                  }
                  disabled={idx === doc.experience.length - 1}
                  className="text-fg-subtle hover:text-fg cursor-pointer p-1 disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...doc,
                      experience: doc.experience.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-fg-subtle hover:text-red cursor-pointer p-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                placeholder="Company"
                value={exp.company}
                onChange={(e) => {
                  const next = [...doc.experience];
                  next[idx] = { ...exp, company: e.target.value };
                  onChange({ ...doc, experience: next });
                }}
                className={INPUT_CLS}
              />
              <input
                placeholder="Period"
                value={exp.period}
                onChange={(e) => {
                  const next = [...doc.experience];
                  next[idx] = { ...exp, period: e.target.value };
                  onChange({ ...doc, experience: next });
                }}
                className={INPUT_CLS}
              />
              <input
                placeholder="Role"
                value={exp.role}
                onChange={(e) => {
                  const next = [...doc.experience];
                  next[idx] = { ...exp, role: e.target.value };
                  onChange({ ...doc, experience: next });
                }}
                className={INPUT_CLS}
              />
              <input
                placeholder="Location"
                value={exp.location}
                onChange={(e) => {
                  const next = [...doc.experience];
                  next[idx] = { ...exp, location: e.target.value };
                  onChange({ ...doc, experience: next });
                }}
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
                onChange={(e) => {
                  const next = [...doc.experience];
                  next[idx] = {
                    ...exp,
                    bullets: e.target.value.split("\n"),
                  };
                  onChange({ ...doc, experience: next });
                }}
                className={INPUT_CLS}
              />
            </div>
          </div>
        ))}
      </SectionCard>

      <SectionCard
        title="Projects"
        count={doc.projects.length}
        action={
          <button
            type="button"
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
            className="text-blue hover:underline inline-flex cursor-pointer items-center gap-1 text-[11px]"
          >
            <Plus className="h-3 w-3" />
            add
          </button>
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
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...doc,
                      projects: moveItem(doc.projects, idx, -1),
                    })
                  }
                  disabled={idx === 0}
                  className="text-fg-subtle hover:text-fg cursor-pointer p-1 disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...doc,
                      projects: moveItem(doc.projects, idx, 1),
                    })
                  }
                  disabled={idx === doc.projects.length - 1}
                  className="text-fg-subtle hover:text-fg cursor-pointer p-1 disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...doc,
                      projects: doc.projects.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-fg-subtle hover:text-red cursor-pointer p-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                placeholder="Project name"
                value={proj.name}
                onChange={(e) => {
                  const next = [...doc.projects];
                  next[idx] = { ...proj, name: e.target.value };
                  onChange({ ...doc, projects: next });
                }}
                className={INPUT_CLS}
              />
              <input
                placeholder="Period"
                value={proj.period}
                onChange={(e) => {
                  const next = [...doc.projects];
                  next[idx] = { ...proj, period: e.target.value };
                  onChange({ ...doc, projects: next });
                }}
                className={INPUT_CLS}
              />
              <input
                placeholder="URL (GitHub / live)"
                value={proj.url ?? ""}
                onChange={(e) => {
                  const next = [...doc.projects];
                  next[idx] = { ...proj, url: e.target.value };
                  onChange({ ...doc, projects: next });
                }}
                className={INPUT_CLS}
              />
              <input
                placeholder="Tech stack (comma-separated)"
                value={proj.stack.join(", ")}
                onChange={(e) => {
                  const next = [...doc.projects];
                  next[idx] = {
                    ...proj,
                    stack: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  };
                  onChange({ ...doc, projects: next });
                }}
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
                onChange={(e) => {
                  const next = [...doc.projects];
                  next[idx] = { ...proj, bullets: e.target.value.split("\n") };
                  onChange({ ...doc, projects: next });
                }}
                className={INPUT_CLS}
              />
            </div>
          </div>
        ))}
      </SectionCard>

      <SectionCard
        title="Custom Sections"
        count={doc.customSections.length}
        action={
          <button
            type="button"
            onClick={addCustomSection}
            className="text-blue hover:underline inline-flex cursor-pointer items-center gap-1 text-[11px]"
          >
            <Plus className="h-3 w-3" />
            new section
          </button>
        }
      >
        {doc.customSections.length === 0 ? (
          <p className="text-fg-subtle text-[11px]">
            Add custom sections like Certificates, Open Source, or Awards.
          </p>
        ) : (
          doc.customSections.map((section, sIdx) => (
            <div
              key={section.id}
              className="border-border bg-surface/60 space-y-2.5 rounded-lg border p-3"
            >
              <div className="flex items-center gap-2">
                <input
                  value={section.title}
                  placeholder="Section title"
                  onChange={(e) => {
                    const next = [...doc.customSections];
                    next[sIdx] = { ...section, title: e.target.value };
                    onChange({
                      ...doc,
                      customSections: next,
                      settings: {
                        ...doc.settings,
                        sectionTitles: {
                          ...doc.settings.sectionTitles,
                          [`custom:${section.id}`]: e.target.value,
                        },
                      },
                    });
                  }}
                  className={INPUT_CLS}
                />
                <button
                  type="button"
                  onClick={() => {
                    const next = [...doc.customSections];
                    next[sIdx] = {
                      ...section,
                      items: [
                        ...section.items,
                        {
                          id: makeId("item"),
                          title: "",
                          subtitle: "",
                          period: "",
                          url: "",
                          description: "",
                          bullets: [],
                        },
                      ],
                    };
                    onChange({ ...doc, customSections: next });
                  }}
                  className="text-blue shrink-0 cursor-pointer text-[11px] hover:underline"
                >
                  + item
                </button>
                <button
                  type="button"
                  onClick={() => removeCustomSection(section.id)}
                  className="text-fg-subtle hover:text-red cursor-pointer p-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              {section.items.map((item, iIdx) => (
                <div
                  key={item.id}
                  className="border-border/60 bg-bg/60 space-y-1.5 rounded-md border p-2.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      placeholder="Title"
                      value={item.title}
                      onChange={(e) => {
                        const next = [...doc.customSections];
                        const items = [...section.items];
                        items[iIdx] = { ...item, title: e.target.value };
                        next[sIdx] = { ...section, items };
                        onChange({ ...doc, customSections: next });
                      }}
                      className={INPUT_CLS}
                    />
                    <input
                      placeholder="Period"
                      value={item.period ?? ""}
                      onChange={(e) => {
                        const next = [...doc.customSections];
                        const items = [...section.items];
                        items[iIdx] = { ...item, period: e.target.value };
                        next[sIdx] = { ...section, items };
                        onChange({ ...doc, customSections: next });
                      }}
                      className={INPUT_CLS}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...doc.customSections];
                        next[sIdx] = {
                          ...section,
                          items: section.items.filter((_, k) => k !== iIdx),
                        };
                        onChange({ ...doc, customSections: next });
                      }}
                      className="text-fg-subtle hover:text-red cursor-pointer p-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    <input
                      placeholder="Subtitle"
                      value={item.subtitle ?? ""}
                      onChange={(e) => {
                        const next = [...doc.customSections];
                        const items = [...section.items];
                        items[iIdx] = { ...item, subtitle: e.target.value };
                        next[sIdx] = { ...section, items };
                        onChange({ ...doc, customSections: next });
                      }}
                      className={INPUT_CLS}
                    />
                    <input
                      placeholder="URL (optional)"
                      value={item.url ?? ""}
                      onChange={(e) => {
                        const next = [...doc.customSections];
                        const items = [...section.items];
                        items[iIdx] = { ...item, url: e.target.value };
                        next[sIdx] = { ...section, items };
                        onChange({ ...doc, customSections: next });
                      }}
                      className={INPUT_CLS}
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Bullets (one per line)"
                    value={item.bullets.join("\n")}
                    onChange={(e) => {
                      const next = [...doc.customSections];
                      const items = [...section.items];
                      items[iIdx] = {
                        ...item,
                        bullets: e.target.value
                          .split("\n")
                          .filter((l) => l.length > 0),
                      };
                      next[sIdx] = { ...section, items };
                      onChange({ ...doc, customSections: next });
                    }}
                    className={INPUT_CLS}
                  />
                </div>
              ))}
            </div>
          ))
        )}
      </SectionCard>
    </div>
  );
}
