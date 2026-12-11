import { getGitHubOverview } from "@/lib/github";
import { siteConfig } from "@/lib/site";
import { HeroSection } from "@/features/home/hero-section";
import { TelemetryStrip } from "@/features/home/telemetry-strip";
import { CareerTimeline } from "@/features/home/career-timeline";
import { FeaturedSystems } from "@/features/home/featured-systems";
import { StackMatrix } from "@/features/home/stack-matrix";
import { HomeFooterCta } from "@/features/home/home-footer-cta";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteConfig.baseUrl}/#website`,
      url: siteConfig.baseUrl,
      name: `${siteConfig.name} — ${siteConfig.role}`,
      inLanguage: "en",
      publisher: { "@id": `${siteConfig.baseUrl}/#person` },
    },
    {
      "@type": "ProfilePage",
      "@id": `${siteConfig.baseUrl}/#profilepage`,
      url: siteConfig.baseUrl,
      name: `${siteConfig.name} — ${siteConfig.role}`,
      inLanguage: "en",
      isPartOf: { "@id": `${siteConfig.baseUrl}/#website` },
      mainEntity: { "@id": `${siteConfig.baseUrl}/#person` },
    },
    {
      "@type": "Person",
      "@id": `${siteConfig.baseUrl}/#person`,
      name: siteConfig.name,
      alternateName: siteConfig.alternateName,
      url: siteConfig.baseUrl,
      jobTitle: siteConfig.role,
      sameAs: [siteConfig.links.github, siteConfig.links.linkedin],
      knowsLanguage: ["English", "Russian", "Ukrainian", "Slovak"],
      knowsAbout: [
        "Rust",
        "Linux Internals",
        "Embedded Systems",
        "ESP32-C6",
        "Internet of Things",
        "TypeScript",
        "PostgreSQL",
        "Redis",
        "Binary Protocols",
        "Next.js",
      ],
    },
  ],
};

export default async function HomePage() {
  const github = await getGitHubOverview();

  return (
    <>
      <HeroSection />
      <TelemetryStrip github={github} />
      <CareerTimeline />
      <FeaturedSystems />
      <StackMatrix github={github} />
      <HomeFooterCta />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
