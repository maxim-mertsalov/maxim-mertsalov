import type { Metadata } from "next";
import { Suspense } from "react";
import { getVisibleProjects } from "@/lib/content";
import { ProjectsWorkspace } from "@/features/projects/projects-workspace";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Systems programming, bare-metal ESP32 firmware, backend microservices, and web projects by Maksym Mertsalov.",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsPage() {
  const projects = await getVisibleProjects();

  return (
    <Suspense>
      <ProjectsWorkspace projects={projects} />
    </Suspense>
  );
}
