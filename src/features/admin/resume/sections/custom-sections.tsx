"use client";

import { Trash2 } from "lucide-react";
import type { ResumeCustomItem } from "@/db/schema";
import type { NormalizedResumeDocument } from "@/features/resume/defaults";
import { AddButton, INPUT_CLS, SectionCard, makeId } from "../editor-primitives";
import { MarkdownTextarea } from "../markdown-textarea";

export function CustomSectionsEditor({
  doc,
  onChange,
}: {
  doc: NormalizedResumeDocument;
  onChange: (next: NormalizedResumeDocument) => void;
}) {
  const addSection = () => {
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

  const removeSection = (id: string) => {
    const key = `custom:${id}`;
    const restTitles = { ...doc.settings.sectionTitles };
    delete restTitles[key];
    const restIcons = { ...doc.settings.sectionIcons };
    delete restIcons[key];

    onChange({
      ...doc,
      customSections: doc.customSections.filter((s) => s.id !== id),
      settings: {
        ...doc.settings,
        sectionOrder: doc.settings.sectionOrder.filter((k) => k !== key),
        hiddenSections: doc.settings.hiddenSections.filter((k) => k !== key),
        sectionTitles: restTitles,
        sectionIcons: restIcons,
      },
    });
  };

  const updateItem = (
    sIdx: number,
    iIdx: number,
    patch: Partial<ResumeCustomItem>
  ) => {
    const next = [...doc.customSections];
    const section = next[sIdx];
    const items = [...section.items];
    items[iIdx] = { ...items[iIdx], ...patch };
    next[sIdx] = { ...section, items };
    onChange({ ...doc, customSections: next });
  };

  return (
    <SectionCard
      title="Custom Sections"
      count={doc.customSections.length}
      action={<AddButton label="new section" onClick={addSection} />}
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
                onClick={() => removeSection(section.id)}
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
                    onChange={(e) => updateItem(sIdx, iIdx, { title: e.target.value })}
                    className={INPUT_CLS}
                  />
                  <input
                    placeholder="Period"
                    value={item.period ?? ""}
                    onChange={(e) => updateItem(sIdx, iIdx, { period: e.target.value })}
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
                    onChange={(e) =>
                      updateItem(sIdx, iIdx, { subtitle: e.target.value })
                    }
                    className={INPUT_CLS}
                  />
                  <input
                    placeholder="URL (optional)"
                    value={item.url ?? ""}
                    onChange={(e) => updateItem(sIdx, iIdx, { url: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
                <MarkdownTextarea
                  label="Description (optional, supports - bullets)"
                  rows={2}
                  allowList
                  placeholder="Short description or formatted text"
                  value={item.description ?? ""}
                  onChange={(description) =>
                    updateItem(sIdx, iIdx, { description })
                  }
                />
                <MarkdownTextarea
                  label="Bullets (one per line · **bold**, *italic*, ~~strike~~)"
                  rows={3}
                  placeholder="One bullet per line"
                  value={item.bullets.join("\n")}
                  onChange={(val) =>
                    updateItem(sIdx, iIdx, { bullets: val.split("\n") })
                  }
                />
              </div>
            ))}
          </div>
        ))
      )}
    </SectionCard>
  );
}
