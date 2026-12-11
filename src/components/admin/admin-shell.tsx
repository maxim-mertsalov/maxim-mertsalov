"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  FileCode2,
  FileText,
  FolderGit2,
  GitBranch,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  X,
} from "lucide-react";
import type { AdminSession } from "@/lib/auth";
import { cn } from "@/lib/utils";

type AdminShellProps = {
  session: AdminSession;
  unreadCount: number;
  children: React.ReactNode;
};

type NavItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: number;
  disabled?: boolean;
  soon?: string;
};

export function AdminShell({ session, unreadCount, children }: AdminShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems: NavItem[] = [
    {
      label: "overview",
      href: "/admin",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      label: "profile & stack",
      href: "/admin/profile",
      icon: <User className="h-4 w-4" />,
    },
    {
      label: "timeline",
      href: "/admin/timeline",
      icon: <GitBranch className="h-4 w-4" />,
    },
    {
      label: "inbox",
      href: "/admin/inbox",
      icon: <Inbox className="h-4 w-4" />,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    {
      label: "projects",
      href: "/admin/projects",
      icon: <FolderGit2 className="h-4 w-4" />,
      disabled: true,
      soon: "stage 3",
    },
    {
      label: "about files",
      href: "/admin/about",
      icon: <FileCode2 className="h-4 w-4" />,
      disabled: true,
      soon: "stage 4",
    },
    {
      label: "resume",
      href: "/admin/resume",
      icon: <FileText className="h-4 w-4" />,
      disabled: true,
      soon: "stage 5",
    },
  ];

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const navList = (
    <nav className="flex-1 space-y-1 p-3" aria-label="Admin navigation">
      {navItems.map((item) => {
        if (item.disabled) {
          return (
            <div
              key={item.href}
              className="text-fg-subtle/60 flex items-center justify-between rounded-md px-3 py-2 text-xs select-none"
            >
              <span className="flex items-center gap-2.5">
                {item.icon}
                <span>{item.label}</span>
              </span>
              <span className="border-border/60 rounded border px-1.5 py-0.5 text-[10px]">
                {item.soon}
              </span>
            </div>
          );
        }

        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setSidebarOpen(false)}
            className={cn(
              "flex items-center justify-between rounded-md px-3 py-2 text-xs transition-colors",
              active
                ? "bg-hover text-fg border-l-2 border-accent"
                : "text-fg-muted hover:bg-hover/70 hover:text-fg"
            )}
          >
            <span className="flex items-center gap-2.5">
              <span className={active ? "text-accent" : "text-fg-subtle"}>
                {item.icon}
              </span>
              <span>{item.label}</span>
            </span>
            {item.badge !== undefined && (
              <span className="bg-accent/20 text-accent rounded-full px-1.5 py-0.5 text-[10px]">
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="bg-surface flex min-h-dvh flex-col">
      <header className="border-border bg-bg sticky top-0 z-40 flex h-[54px] items-center justify-between border-b px-4">
        <div className="flex items-center gap-3 text-sm">
          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            className="border-border text-fg-muted hover:text-fg flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border md:hidden"
            aria-label="Toggle admin menu"
          >
            {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
          <Link href="/admin" className="flex items-center gap-2">
            <span className="text-accent">&gt;</span>
            <span className="text-fg">admin</span>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="text-fg-muted hover:text-fg hidden items-center gap-1.5 text-xs transition-colors sm:inline-flex"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>live site</span>
          </Link>

          <div className="border-border hidden h-4 border-l sm:block" />

          <div className="flex items-center gap-2 text-xs">
            {session.avatarUrl && (
              <Image
                src={session.avatarUrl}
                alt={session.login}
                width={22}
                height={22}
                className="border-border rounded-full border"
              />
            )}
            <span className="text-fg-muted hidden sm:inline">@{session.login}</span>
          </div>

          <form action="/api/auth/logout" method="POST">
            <button
              type="submit"
              className="border-border bg-surface text-fg-muted hover:border-fg-subtle hover:text-fg inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">logout</span>
            </button>
          </form>
        </div>
      </header>

      <div className="flex flex-1">
        <aside className="border-border bg-bg hidden w-56 shrink-0 flex-col border-r md:flex">
          {navList}
        </aside>

        {sidebarOpen && (
          <div className="bg-bg fixed inset-x-0 top-[54px] bottom-0 z-30 flex flex-col md:hidden">
            {navList}
            <div className="border-border border-t p-4">
              <Link
                href="/"
                onClick={() => setSidebarOpen(false)}
                className="text-fg-muted hover:text-fg inline-flex items-center gap-1.5 text-xs"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>back to live site</span>
              </Link>
            </div>
          </div>
        )}

        <main className="min-w-0 flex-1 px-5 py-8 md:px-8">{children}</main>
      </div>
    </div>
  );
}
