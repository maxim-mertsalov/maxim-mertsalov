import type { Metadata } from "next";
import {
  getFeaturedProjects,
  getSiteProfile,
  getVisibleTimeline,
} from "@/lib/content";
import { getGitHubOverview } from "@/lib/github";
import { siteConfig } from "@/lib/site";
import { HeroSection } from "@/features/home/hero-section";
import { TelemetryStrip } from "@/features/home/telemetry-strip";
import { CareerTimeline } from "@/features/home/career-timeline";
import { FeaturedSystems } from "@/features/home/featured-systems";
import { StackMatrix } from "@/features/home/stack-matrix";
import { HomeFooterCta } from "@/features/home/home-footer-cta";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    title: `${siteConfig.name} — ${siteConfig.role}`,
    description: siteConfig.tagline,
    url: siteConfig.baseUrl,
    siteName: siteConfig.name,
    type: "website",
    locale: "en_US",
  },
};

export default async function HomePage() {
  const [profile, timeline, featuredProjects, github] = await Promise.all([
    getSiteProfile(),
    getVisibleTimeline(),
    getFeaturedProjects(),
    getGitHubOverview(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteConfig.baseUrl}/#website`,
        url: siteConfig.baseUrl,
        name: `${profile.name} — ${profile.role}`,
        inLanguage: "en",
        publisher: { "@id": `${siteConfig.baseUrl}/#person` },
      },
      {
        "@type": "ProfilePage",
        "@id": `${siteConfig.baseUrl}/#profilepage`,
        url: siteConfig.baseUrl,
        name: `${profile.name} — ${profile.role}`,
        inLanguage: "en",
        isPartOf: { "@id": `${siteConfig.baseUrl}/#website` },
        mainEntity: { "@id": `${siteConfig.baseUrl}/#person` },
      },
      {
        "@type": "Person",
        "@id": `${siteConfig.baseUrl}/#person`,
        name: profile.name,
        alternateName: profile.alternateName,
        url: siteConfig.baseUrl,
        jobTitle: profile.role,
        sameAs: [profile.links.github, profile.links.linkedin],
        knowsLanguage: profile.languages.map((lang) => lang.name),
        knowsAbout: profile.skillGroups.flatMap((g) => g.items.map((i) => i.name)),
      },
    ],
  };

  return (
    <>
      <HeroSection profile={profile} />
      <TelemetryStrip profile={profile} github={github} />
      <CareerTimeline entries={timeline} />
      <FeaturedSystems projects={featuredProjects} />
      <StackMatrix skillGroups={profile.skillGroups} github={github} />
      <HomeFooterCta profile={profile} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
