import type { Metadata } from "next";
import { PublicResumeView } from "@/features/resume/public-resume-view";
import { getPrimaryResume } from "@/lib/content";

export const metadata: Metadata = {
  title: "Resume",
  description:
    "Resume of Maksym Mertsalov — Backend & Systems Software Engineer.",
  alternates: { canonical: "/resume" },
};

export default async function ResumePage() {
  const resume = await getPrimaryResume();
  return <PublicResumeView resume={resume} />;
}
