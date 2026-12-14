import type { Metadata } from "next";
import { Suspense } from "react";
import {
  getSiteProfile,
  getVisibleAboutFiles,
  getVisibleTimeline,
} from "@/lib/content";
import { resolveGeneratedContent } from "@/features/about/code-generators";
import { highlightCodeLines } from "@/features/about/highlight";
import {
  AboutWorkspace,
  type PreparedAboutFile,
} from "@/features/about/about-workspace";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About Me",
  description:
    "Interactive IDE view of Maksym Mertsalov's engineering profile, tech stack, timeline, and personal notes.",
  path: "/about",
});

export default async function AboutPage() {
  const [aboutFiles, profile, timeline] = await Promise.all([
    getVisibleAboutFiles(),
    getSiteProfile(),
    getVisibleTimeline(),
  ]);

  const preparedFiles: PreparedAboutFile[] = await Promise.all(
    aboutFiles.map(async (file) => {
      const generated =
        file.sourceMode === "generated"
          ? resolveGeneratedContent(file.slug, profile, timeline)
          : null;
      const rawContent = (generated ?? file.content).trimEnd();
      const highlightedLines = await highlightCodeLines(
        rawContent,
        file.language
      );

      return {
        slug: file.slug,
        folder: file.folder,
        title: file.title,
        language: file.language,
        sourceMode: file.sourceMode,
        rawContent,
        highlightedLines,
        notes: file.notes,
      };
    })
  );

  return (
    <Suspense>
      <AboutWorkspace
        files={preparedFiles}
        profile={profile}
        timeline={timeline}
      />
    </Suspense>
  );
}
