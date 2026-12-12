"use client";

import { Trash2 } from "lucide-react";
import type { NormalizedResumeDocument } from "@/features/resume/defaults";
import {
  AddButton,
  INPUT_CLS,
  ItemOrderActions,
  SectionCard,
  makeId,
  moveItem,
} from "../editor-primitives";

export function LanguagesSection({
  doc,
  onChange,
}: {
  doc: NormalizedResumeDocument;
  onChange: (next: NormalizedResumeDocument) => void;
}) {
  return (
    <SectionCard
      title="Languages"
      count={doc.languages.length}
      action={
        <AddButton
          onClick={() =>
            onChange({
              ...doc,
              languages: [...doc.languages, { name: "", level: "" }],
            })
          }
        />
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
  );
}

export function SkillsSection({
  doc,
  onChange,
}: {
  doc: NormalizedResumeDocument;
  onChange: (next: NormalizedResumeDocument) => void;
}) {
  return (
    <SectionCard
      title="Skills"
      count={doc.skills.length}
      action={
        <AddButton
          label="add group"
          onClick={() =>
            onChange({
              ...doc,
              skills: [
                ...doc.skills,
                { id: makeId("skill"), title: "New Group", items: [] },
              ],
            })
          }
        />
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
            <ItemOrderActions
              index={idx}
              total={doc.skills.length}
              onMove={(dir) =>
                onChange({ ...doc, skills: moveItem(doc.skills, idx, dir) })
              }
              onDelete={() =>
                onChange({
                  ...doc,
                  skills: doc.skills.filter((_, i) => i !== idx),
                })
              }
            />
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
  );
}
