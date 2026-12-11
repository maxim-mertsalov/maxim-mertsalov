"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import type { PublicProfile } from "@/lib/content";

type SocialLinkItem = {
  label: string;
  href: string;
};

export function ContactSidebar({ profile }: { profile: PublicProfile }) {
  const [contactsOpen, setContactsOpen] = useState(true);
  const [socialsOpen, setSocialsOpen] = useState(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyValue = (key: string, value: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1500);
  };

  const socialLinks: SocialLinkItem[] = [
    profile.links.github && { label: "GitHub", href: profile.links.github },
    profile.links.linkedin && { label: "LinkedIn", href: profile.links.linkedin },
    profile.links.telegram && { label: "Telegram", href: profile.links.telegram },
    profile.links.instagram && { label: "Instagram", href: profile.links.instagram },
  ].filter((item): item is SocialLinkItem => Boolean(item));

  return (
    <aside className="border-border bg-bg/50 w-full shrink-0 border-b md:flex md:h-full md:w-68 md:flex-col md:overflow-y-auto md:border-r md:border-b-0">
      <div className="border-border border-b">
        <button
          type="button"
          onClick={() => setContactsOpen((prev) => !prev)}
          className="text-fg hover:bg-hover/60 flex h-9 w-full cursor-pointer items-center gap-2 px-4 text-xs transition-colors"
        >
          {contactsOpen ? (
            <ChevronDown className="text-fg-muted h-3.5 w-3.5 shrink-0" />
          ) : (
            <ChevronRight className="text-fg-muted h-3.5 w-3.5 shrink-0" />
          )}
          <span>contacts</span>
        </button>

        {contactsOpen && (
          <div className="space-y-2.5 px-4 pt-2 pb-4 text-xs">
            <div className="group flex items-center justify-between gap-2">
              <a
                href={`mailto:${profile.email}`}
                className="text-fg-muted hover:text-fg flex min-w-0 items-center gap-2 transition-colors"
                title={profile.email}
              >
                <Mail className="text-fg-subtle h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{profile.email}</span>
              </a>
              <button
                type="button"
                onClick={() => copyValue("email", profile.email)}
                aria-label="Copy email"
                title="Copy email"
                className="text-fg-subtle hover:text-fg shrink-0 cursor-pointer rounded p-1 transition-colors"
              >
                {copiedKey === "email" ? (
                  <Check className="text-green h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <div className="group flex items-center justify-between gap-2">
              <a
                href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                className="text-fg-muted hover:text-fg flex min-w-0 items-center gap-2 transition-colors"
              >
                <Phone className="text-fg-subtle h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{profile.phone}</span>
              </a>
              <button
                type="button"
                onClick={() => copyValue("phone", profile.phone)}
                aria-label="Copy phone"
                title="Copy phone"
                className="text-fg-subtle hover:text-fg shrink-0 cursor-pointer rounded p-1 transition-colors"
              >
                {copiedKey === "phone" ? (
                  <Check className="text-green h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <div className="text-fg-subtle flex items-center gap-2 pt-1">
              <MapPin className="text-accent h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{profile.location}</span>
            </div>
          </div>
        )}
      </div>

      <div className="border-border md:border-b">
        <button
          type="button"
          onClick={() => setSocialsOpen((prev) => !prev)}
          className="text-fg hover:bg-hover/60 flex h-9 w-full cursor-pointer items-center gap-2 px-4 text-xs transition-colors"
        >
          {socialsOpen ? (
            <ChevronDown className="text-fg-muted h-3.5 w-3.5 shrink-0" />
          ) : (
            <ChevronRight className="text-fg-muted h-3.5 w-3.5 shrink-0" />
          )}
          <span>find_me_also_in</span>
        </button>

        {socialsOpen && (
          <div className="space-y-1.5 px-4 pt-2 pb-4 text-xs">
            {socialLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-fg-muted hover:text-fg flex items-center justify-between rounded-md py-1 transition-colors"
              >
                <span>{item.label}</span>
                <ArrowUpRight className="text-fg-subtle h-3 w-3" />
              </a>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
