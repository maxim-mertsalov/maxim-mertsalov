import type { Metadata } from "next";
import { PublicResumeView } from "@/features/resume/public-resume-view";
import { getPrimaryResume } from "@/lib/content";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Resume",
  description:
    "Resume of Maksym Mertsalov — Backend & Systems Software Engineer.",
  path: "/resume",
});

export default async function ResumePage() {
  const resume = await getPrimaryResume();
  return <PublicResumeView resume={resume} />;
}
