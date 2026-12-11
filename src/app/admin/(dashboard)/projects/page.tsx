import { asc } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db";
import { projects } from "@/db/schema";
import { siteConfig } from "@/lib/site";
import {
  ProjectsManager,
  type AdminProjectItem,
} from "@/features/admin/projects-manager";

export default async function AdminProjectsPage() {
  let items: AdminProjectItem[] = [];

  if (isDatabaseConfigured()) {
    const db = getDb();
    items = await db
      .select()
      .from(projects)
      .orderBy(asc(projects.sortOrder), asc(projects.id));
  }

  return (
    <div className="mx-auto max-w-5xl">
      <ProjectsManager
        initialProjects={items}
        defaultOrgs={[...siteConfig.githubOrgs]}
      />
    </div>
  );
}
