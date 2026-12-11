import type { MetadataRoute } from "next";
import data from "@content/about_db.json";
import { getVisibleProjects } from "@/lib/content";
import { siteConfig } from "@/lib/site";

type FileNode = {
  type: "file";
  title: string;
  lang?: string;
  path?: string;
};

type FolderNode = {
  type: "folder";
  title: string;
  items?: AboutNode[];
};

type AboutNode = FileNode | FolderNode;

const baseUrl = siteConfig.baseUrl;

function collectAboutEntries(nodes: AboutNode[]): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const node of nodes) {
    if (node.type === "file" && node.path) {
      entries.push({
        url: `${baseUrl}/about?file=${encodeURIComponent(node.path)}&title=${encodeURIComponent(node.title)}`,
        lastModified: new Date(),
      });
    } else if (node.type === "folder" && node.items) {
      entries.push(...collectAboutEntries(node.items));
    }
  }

  return entries;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const visibleProjects = await getVisibleProjects();

  const staticUrls: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: now },
    { url: `${baseUrl}/about`, lastModified: now },
    { url: `${baseUrl}/projects`, lastModified: now },
    { url: `${baseUrl}/contact`, lastModified: now },
  ];

  const projectUrls: MetadataRoute.Sitemap = visibleProjects.map((project) => ({
    url: `${baseUrl}/projects/${project.slug}`,
    lastModified: project.githubPushedAt ? new Date(project.githubPushedAt) : now,
  }));

  return [
    ...staticUrls,
    ...projectUrls,
    ...collectAboutEntries(data as AboutNode[]),
  ];
}
