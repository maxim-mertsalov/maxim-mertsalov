import type { MetadataRoute } from "next";
import { getVisibleAboutFiles, getVisibleProjects } from "@/lib/content";
import { siteConfig } from "@/lib/site";

const baseUrl = siteConfig.baseUrl;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const [visibleProjects, visibleAbout] = await Promise.all([
    getVisibleProjects(),
    getVisibleAboutFiles(),
  ]);

  const staticUrls: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: now },
    { url: `${baseUrl}/about`, lastModified: now },
    { url: `${baseUrl}/projects`, lastModified: now },
    { url: `${baseUrl}/resume`, lastModified: now },
    { url: `${baseUrl}/contact`, lastModified: now },
  ];

  const projectUrls: MetadataRoute.Sitemap = visibleProjects.map((project) => ({
    url: `${baseUrl}/projects/${project.slug}`,
    lastModified: project.githubPushedAt ? new Date(project.githubPushedAt) : now,
  }));

  const aboutUrls: MetadataRoute.Sitemap = visibleAbout.map((file) => ({
    url: `${baseUrl}/about?file=${encodeURIComponent(file.slug)}`,
    lastModified: now,
  }));

  return [...staticUrls, ...projectUrls, ...aboutUrls];
}
