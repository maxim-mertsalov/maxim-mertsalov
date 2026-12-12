import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/about", "/projects", "/resume", "/contact"],
      disallow: ["/admin", "/api/"],
    },
    sitemap: `${siteConfig.baseUrl}/sitemap.xml`,
  };
}