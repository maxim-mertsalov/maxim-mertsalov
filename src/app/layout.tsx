import type { Metadata } from "next";
import { Fira_Code } from "next/font/google";
import "./globals.css";
import { Header } from "@components/header/header";
import { siteConfig } from "@/lib/site";

const firaCode = Fira_Code({
  subsets: ["latin"],
  variable: "--font-fira-code",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.baseUrl),
  title: {
    default: `${siteConfig.name} — ${siteConfig.role}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: `${siteConfig.name} — ${siteConfig.role}. ${siteConfig.tagline}`,
  openGraph: {
    title: `${siteConfig.name} — ${siteConfig.role}`,
    siteName: siteConfig.name,
    description: siteConfig.tagline,
    url: siteConfig.baseUrl,
    type: "website",
    locale: "en_US",
  },
  verification: {
    google: "7jDV39ogN1lCnxOb6tD4vSRVOlmtemM0pnc_8vz_V_k",
  },
  keywords: [
    "Maksym Mertsalov",
    "Maxim Mertsalov",
    "Backend Engineer",
    "Systems Software Engineer",
    "Rust",
    "Linux Internals",
    "Embedded",
    "ESP32-C6",
    "IoT",
    "TypeScript",
    "Next.js",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={firaCode.variable}>
      <body className="font-mono">
        <div className="body">
          <Header />
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
