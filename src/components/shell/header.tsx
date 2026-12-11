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

    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const isNavActive = (href: string) => {
    if (href === "/") return activePath === "/";
    return activePath === href || activePath.startsWith(`${href}/`);
  };

  return (
    <>
      <header
        className={cn(
          "shell-header sticky top-0 z-50 flex h-[54px] w-full shrink-0 items-center justify-between gap-3 border-b border-border px-4",
          mobileOpen
            ? "bg-bg"
            : isHome && isExpanded
              ? "bg-bg/85 backdrop-blur-md transition-colors duration-200"
              : "bg-bg transition-colors duration-200"
        )}
      >
        <div className="flex shrink-0 items-center gap-4 lg:gap-5">
          <ShellLink
            href="/"
            onClick={() => setMobileOpen(false)}
            className="text-fg hover:text-white flex items-center gap-2 text-sm tracking-tight transition-colors"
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

        <button
          type="button"
          onClick={openCommandPalette}
          className="border-border bg-surface/90 text-fg-muted hover:border-fg-subtle hover:bg-hover hover:text-fg absolute left-1/2 hidden h-8 w-[280px] -translate-x-1/2 cursor-pointer items-center justify-between gap-2 rounded-md border px-3 text-xs transition-colors xl:flex 2xl:w-[340px]"
          aria-label="Open command palette"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="text-fg-subtle h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Search or run command...</span>
          </span>
          <kbd className="border-border bg-bg text-fg-subtle shrink-0 rounded border px-1.5 py-0.5 text-[10px] leading-none">
            ⌘K
          </kbd>
        </button>

        <div className="hidden shrink-0 items-center gap-2 md:flex">
          <button
            type="button"
            onClick={openCommandPalette}
            className="border-border bg-surface/90 text-fg-muted hover:border-fg-subtle hover:bg-hover hover:text-fg flex h-8 cursor-pointer items-center gap-1.5 rounded-md border px-2 text-xs transition-colors xl:hidden"
            aria-label="Open command palette"
            title="Search (⌘K)"
          >
            <Search className="h-3.5 w-3.5" />
            <kbd className="border-border bg-bg text-fg-subtle hidden rounded border px-1 py-0.5 text-[10px] leading-none lg:inline">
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
            onClick={() => {
              setMobileOpen(false);
              openCommandPalette();
            }}
            className="border-border text-fg-muted hover:text-fg flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border"
            aria-label="Open command palette"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="border-border text-fg-muted hover:text-fg flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Opens cleanly below the stationary 54px header */}
      <div
        className={cn(
          "bg-bg fixed inset-x-0 top-[54px] bottom-0 z-40 flex flex-col transition-opacity duration-150 ease-out md:hidden",
          mobileOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        )}
        role="dialog"
        aria-modal={mobileOpen}
        aria-hidden={!mobileOpen}
        aria-label="Mobile navigation"
      >
        <nav
          className={cn(
            "mt-6 flex flex-col gap-2 px-4 transition-transform duration-200 ease-out",
            mobileOpen ? "translate-y-0" : "-translate-y-2"
          )}
        >
          {[...siteConfig.nav, siteConfig.contactNav].map((item) => {
            const active = isNavActive(item.href);
            return (
              <ShellLink
                key={item.href}
                href={item.href}
                tabIndex={mobileOpen ? 0 : -1}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-md border px-4 py-3 text-base transition-colors",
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

        <div className="text-fg-subtle border-border mt-auto border-t px-4 py-4 text-xs">
          {siteConfig.location} · {siteConfig.role}
        </div>
      </div>
    </>
  );
}
