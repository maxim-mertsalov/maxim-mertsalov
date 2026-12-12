"use client";

import type { NormalizedResumeDocument } from "@/features/resume/defaults";
import { BasicsSection } from "./sections/basics-section";
import { CustomSectionsEditor } from "./sections/custom-sections";
import {
  EducationSection,
  ExperienceSection,
  ProjectsSection,
} from "./sections/entries-sections";
import {
  LanguagesSection,
  SkillsSection,
} from "./sections/simple-lists-sections";

export function ResumeContentEditor({
  doc,
  onChange,
  onNotify,
}: {
  doc: NormalizedResumeDocument;
  onChange: (next: NormalizedResumeDocument) => void;
  onNotify?: (tone: "saving" | "saved" | "error", msg: string) => void;
}) {
  return (
    <div className="space-y-3 text-xs">
      <BasicsSection doc={doc} onChange={onChange} onNotify={onNotify} />
      <LanguagesSection doc={doc} onChange={onChange} />
      <SkillsSection doc={doc} onChange={onChange} />
      <EducationSection doc={doc} onChange={onChange} />
      <ExperienceSection doc={doc} onChange={onChange} />
      <ProjectsSection doc={doc} onChange={onChange} />
      <CustomSectionsEditor doc={doc} onChange={onChange} />
    </div>
  );
}
