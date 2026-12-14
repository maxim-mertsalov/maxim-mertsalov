import { getProjectBySlug } from "@/lib/content";
import {
  PROJECT_OG_SIZE,
  renderProjectOgImage,
} from "@/features/projects/project-og-card";

export const alt = "Project — Maksym Mertsalov";
export const size = PROJECT_OG_SIZE;
export const contentType = "image/png";

export default async function ProjectOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  return renderProjectOgImage(project, slug);
}
