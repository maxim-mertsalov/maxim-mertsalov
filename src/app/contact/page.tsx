import type { Metadata } from "next";
import { ContactWorkspace } from "@/features/contact/contact-workspace";
import { getSiteProfile } from "@/lib/content";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact",
  description:
    "Reach out to Maksym Mertsalov via direct message, email, LinkedIn, or Telegram.",
  path: "/contact",
});

export default async function ContactPage() {
  const profile = await getSiteProfile();
  return <ContactWorkspace profile={profile} />;
}
