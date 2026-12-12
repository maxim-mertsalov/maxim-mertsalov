import { ArrowUpRight, Mail, Terminal } from "lucide-react";
import type { PublicProfile } from "@/lib/content";
import { ShellLink } from "@components/shell/shell-link";
import { TrophyCounter } from "./trophy-counter";

export function HomeFooterCta({ profile }: { profile: PublicProfile }) {
  return (
    <footer className="border-border bg-bg border-t">
      <div className="mx-auto w-full max-w-[1156px] px-5 py-16 md:px-8">
        <div className="border-border bg-surface flex flex-col justify-between gap-6 rounded-xl border p-6 md:flex-row md:items-center md:p-8">
          <div>
            <div className="text-fg-subtle flex items-center gap-2 text-xs">
              <Terminal className="text-accent h-3.5 w-3.5" />
              <span>$ ./connect.sh</span>
            </div>
            <h2 className="text-fg mt-2 text-xl font-normal sm:text-2xl">
              Want to collaborate or discuss a system?
            </h2>
            <p className="text-fg-muted mt-2 max-w-lg text-xs leading-relaxed">
              Open to interesting backend, Rust, embedded, and Linux engineering
              problems. Reach out directly via the form or socials.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ShellLink
              href="/contact"
              className="border-accent/60 bg-accent/15 text-fg hover:bg-accent/25 inline-flex items-center gap-2 rounded-md border px-4 py-2.5 text-xs transition-colors"
            >
              <Mail className="text-accent h-3.5 w-3.5" />
              <span>_contact_me</span>
            </ShellLink>

            <ShellLink
              href="/about"
              className="border-border bg-bg text-fg-muted hover:border-fg-subtle hover:text-fg inline-flex items-center gap-2 rounded-md border px-4 py-2.5 text-xs transition-colors"
            >
              <span>_about_me</span>
            </ShellLink>
          </div>
        </div>

        <div className="text-fg-subtle mt-10 flex flex-col items-start justify-between gap-4 text-xs sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              {profile.name} · {profile.location}
            </span>
            <span className="text-border">·</span>
            <TrophyCounter />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href={profile.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-fg inline-flex items-center gap-1 transition-colors"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
            <a
              href={profile.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-fg inline-flex items-center gap-1 transition-colors"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
            <a
              href={profile.links.telegram}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-fg inline-flex items-center gap-1 transition-colors"
            >
              <span>Telegram</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
