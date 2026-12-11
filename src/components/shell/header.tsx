"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ShellLink } from "./shell-link";
import { useShell } from "./window-shell";

type HeaderProps = {
  previewHref?: string;
};

export function Header({ previewHref }: HeaderProps) {
  const pathname = usePathname();
  const { isExpanded, isHome, openCommandPalette } = useShell();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activePath = previewHref ?? pathname;

  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const isNavActive = (href: string) => {
    if (href === "/") return activePath === "/";
    return activePath === href || activePath.startsWith(`${href}/`);
  };

  return (
    <header
      className={cn(
        "shell-header sticky top-0 z-40 flex h-[54px] w-full shrink-0 items-center justify-between border-b border-border px-4 transition-colors duration-200",
        isHome && isExpanded
          ? "bg-bg/85 backdrop-blur-md"
          : "bg-bg"
      )}
    >
      <div className="flex items-center gap-5">
        <ShellLink
          href="/"
          className="text-fg hover:text-white flex items-center gap-2 text-sm tracking-tight transition-colors md:min-w-[164px]"
        >
          <span className="text-accent select-none">&gt;</span>
          <span>{siteConfig.handle}</span>
        </ShellLink>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {siteConfig.nav.map((item) => {
            const active = isNavActive(item.href);
            return (
              <ShellLink
                key={item.href}
                href={item.href}
                className={cn(
                  "relative rounded px-2.5 py-1.5 text-sm transition-colors",
                  active
                    ? "bg-hover text-fg"
                    : "text-fg-muted hover:bg-hover hover:text-fg"
                )}
              >
                {item.label}
                {active && (
                  <span className="bg-accent absolute inset-x-0 -bottom-[11px] h-[2px] rounded-full" />
                )}
              </ShellLink>
            );
          })}
        </nav>
      </div>

      <div className="hidden items-center gap-3 md:flex">
        <button
          type="button"
          onClick={openCommandPalette}
          className="border-border bg-surface text-fg-muted hover:border-fg-subtle hover:text-fg flex cursor-pointer items-center gap-2 rounded-md border px-2.5 py-1 text-xs transition-colors"
          aria-label="Open command palette"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">search...</span>
          <kbd className="border-border bg-bg text-fg-subtle rounded border px-1 py-0.5 text-[10px] leading-none">
            ⌘K
          </kbd>
        </button>

        <ShellLink
          href={siteConfig.contactNav.href}
          className={cn(
            "relative rounded px-2.5 py-1.5 text-sm transition-colors",
            isNavActive(siteConfig.contactNav.href)
              ? "bg-hover text-fg"
              : "text-fg-muted hover:bg-hover hover:text-fg"
          )}
        >
          {siteConfig.contactNav.label}
          {isNavActive(siteConfig.contactNav.href) && (
            <span className="bg-accent absolute inset-x-0 -bottom-[11px] h-[2px] rounded-full" />
          )}
        </ShellLink>
      </div>

      <div className="flex items-center gap-2 md:hidden">
        <button
          type="button"
          onClick={openCommandPalette}
          className="border-border text-fg-muted hover:text-fg flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border"
          aria-label="Open command palette"
        >
          <Search className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="border-border text-fg-muted hover:text-fg flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border"
          aria-label="Open menu"
        >
          <Menu className="h-4 w-4" />
        </button>
      </div>

      {mobileOpen && (
        <div
          className="bg-bg/98 fixed inset-0 z-50 flex flex-col p-4 backdrop-blur-md md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div className="border-border flex items-center justify-between border-b pb-3">
            <span className="text-fg text-sm">
              <span className="text-accent mr-2">&gt;</span>
              {siteConfig.handle}
            </span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="border-border text-fg-muted hover:text-fg flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="mt-8 flex flex-col gap-2">
            {[...siteConfig.nav, siteConfig.contactNav].map((item) => {
              const active = isNavActive(item.href);
              return (
                <ShellLink
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "border-border flex items-center justify-between rounded-md border px-4 py-3 text-base transition-colors",
                    active
                      ? "border-accent/60 bg-hover text-fg"
                      : "border-transparent text-fg-muted hover:bg-hover hover:text-fg"
                  )}
                >
                  <span>{item.label}</span>
                  {active && <span className="text-accent text-xs">active</span>}
                </ShellLink>
              );
            })}
          </nav>

          <div className="text-fg-subtle border-border mt-auto border-t pt-4 text-xs">
            {siteConfig.location} · {siteConfig.role}
          </div>
        </div>
      )}
    </header>
  );
}
