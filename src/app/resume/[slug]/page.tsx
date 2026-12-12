import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicResumeView } from "@/features/resume/public-resume-view";
import { getPublicResumeBySlug } from "@/lib/content";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const resume = await getPublicResumeBySlug(slug);
  if (!resume) return { title: "Resume Not Found" };

  return {
    title: `${resume.name} · Resume`,
    description: resume.data.basics.headline,
    alternates: { canonical: `/resume/${resume.slug}` },
  };
}

export default async function ResumeVersionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const resume = await getPublicResumeBySlug(slug);
  if (!resume) notFound();

  return <PublicResumeView resume={resume} />;
}
