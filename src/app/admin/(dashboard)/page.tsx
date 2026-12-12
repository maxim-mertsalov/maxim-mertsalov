import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { ArrowRight, Database, GitBranch, Inbox, User } from "lucide-react";
import { getDb, isDatabaseConfigured } from "@/db";
import {
  aboutFiles,
  contactMessages,
  projects,
  resumes,
  timelineEntries,
} from "@/db/schema";

export default async function AdminOverviewPage() {
  const dbReady = isDatabaseConfigured();

  let stats = {
    projects: 0,
    timeline: 0,
    about: 0,
    resumes: 0,
    unreadMessages: 0,
    totalMessages: 0,
  };
  let recentMessages: {
    id: number;
    name: string;
    email: string;
    body: string;
    isRead: boolean;
    createdAt: Date;
  }[] = [];

  let dbOnline = dbReady;
  if (dbReady) {
    try {
      const db = getDb();
      const [
        [projectCount],
        [timelineCount],
        [aboutCount],
        [resumeCount],
        [unreadCount],
        [totalMsgCount],
        latest,
      ] = await Promise.all([
        db.select({ total: count() }).from(projects),
        db.select({ total: count() }).from(timelineEntries),
        db.select({ total: count() }).from(aboutFiles),
        db.select({ total: count() }).from(resumes),
        db
          .select({ total: count() })
          .from(contactMessages)
          .where(eq(contactMessages.isRead, false)),
        db.select({ total: count() }).from(contactMessages),
        db
          .select({
            id: contactMessages.id,
            name: contactMessages.name,
            email: contactMessages.email,
            body: contactMessages.body,
            isRead: contactMessages.isRead,
            createdAt: contactMessages.createdAt,
          })
          .from(contactMessages)
          .orderBy(desc(contactMessages.createdAt))
          .limit(5),
      ]);

      stats = {
        projects: projectCount?.total ?? 0,
        timeline: timelineCount?.total ?? 0,
        about: aboutCount?.total ?? 0,
        resumes: resumeCount?.total ?? 0,
        unreadMessages: unreadCount?.total ?? 0,
        totalMessages: totalMsgCount?.total ?? 0,
      };
      recentMessages = latest;
    } catch {
      dbOnline = false;
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-fg text-2xl font-normal">Overview</h1>
          <p className="text-fg-muted mt-1 text-xs">
            Neon Postgres single source of truth for portfolio, projects, and resume.
          </p>
        </div>

        <span className="border-border bg-bg text-fg-muted inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs">
          <Database className={dbOnline ? "text-green h-3.5 w-3.5" : "text-red h-3.5 w-3.5"} />
          <span>
            {dbOnline
              ? "Neon connected"
              : dbReady
                ? "Neon unreachable (fallback)"
                : "DATABASE_URL missing"}
          </span>
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { label: "Timeline", value: stats.timeline, href: "/admin/timeline" },
          { label: "Projects", value: stats.projects, href: "/admin/projects" },
          { label: "About files", value: stats.about, href: "/admin/about" },
          { label: "Resumes", value: stats.resumes, href: "/admin/resume" },
          {
            label: "Unread inbox",
            value: stats.unreadMessages,
            accent: stats.unreadMessages > 0,
            href: "/admin/inbox",
          },
        ].map((card) => {
          const inner = (
            <div className="border-border bg-bg hover:border-fg-subtle rounded-xl border p-4 transition-colors">
              <div className="text-fg-subtle text-xs">{card.label}</div>
              <div
                className={
                  card.accent
                    ? "text-accent mt-2 text-2xl font-normal"
                    : "text-fg mt-2 text-2xl font-normal"
                }
              >
                {card.value}
              </div>
            </div>
          );
          return card.href ? (
            <Link key={card.label} href={card.href}>
              {inner}
            </Link>
          ) : (
            <div key={card.label}>{inner}</div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link
          href="/admin/profile"
          className="group border-border bg-bg hover:border-fg-subtle flex flex-col justify-between rounded-xl border p-5 transition-colors"
        >
          <div>
            <User className="text-accent h-4 w-4" />
            <h2 className="text-fg mt-3 text-sm font-normal">Profile &amp; Stack</h2>
            <p className="text-fg-muted mt-1 text-xs leading-relaxed">
              Edit headline, bio, links, languages, and stack.toml sections.
            </p>
          </div>
          <span className="text-blue mt-4 inline-flex items-center gap-1 text-xs">
            open editor <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        <Link
          href="/admin/timeline"
          className="group border-border bg-bg hover:border-fg-subtle flex flex-col justify-between rounded-xl border p-5 transition-colors"
        >
          <div>
            <GitBranch className="text-accent h-4 w-4" />
            <h2 className="text-fg mt-3 text-sm font-normal">Career Timeline</h2>
            <p className="text-fg-muted mt-1 text-xs leading-relaxed">
              Manage git-log milestones, highlights, order, and visibility.
            </p>
          </div>
          <span className="text-blue mt-4 inline-flex items-center gap-1 text-xs">
            manage commits <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        <Link
          href="/admin/inbox"
          className="group border-border bg-bg hover:border-fg-subtle flex flex-col justify-between rounded-xl border p-5 transition-colors"
        >
          <div>
            <Inbox className="text-accent h-4 w-4" />
            <h2 className="text-fg mt-3 text-sm font-normal">
              Inbox ({stats.totalMessages})
            </h2>
            <p className="text-fg-muted mt-1 text-xs leading-relaxed">
              Messages submitted from _contact_me archived alongside Telegram.
            </p>
          </div>
          <span className="text-blue mt-4 inline-flex items-center gap-1 text-xs">
            view messages <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      </div>

      <section className="border-border bg-bg rounded-xl border">
        <div className="border-border flex items-center justify-between border-b px-5 py-3.5 text-xs">
          <span className="text-fg">Recent inbox messages</span>
          <Link href="/admin/inbox" className="text-blue hover:underline">
            all messages
          </Link>
        </div>

        {recentMessages.length === 0 ? (
          <div className="text-fg-subtle px-5 py-8 text-center text-xs">
            No messages yet.
          </div>
        ) : (
          <div className="divide-y divide-border/70">
            {recentMessages.map((msg) => (
              <div
                key={msg.id}
                className="flex flex-wrap items-start justify-between gap-3 px-5 py-3.5 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {!msg.isRead && (
                      <span className="bg-accent h-2 w-2 shrink-0 rounded-full" />
                    )}
                    <span className="text-fg">{msg.name}</span>
                    <span className="text-fg-subtle">&lt;{msg.email}&gt;</span>
                  </div>
                  <p className="text-fg-muted mt-1 line-clamp-1">{msg.body}</p>
                </div>
                <span className="text-fg-subtle shrink-0 text-[11px]">
                  {msg.createdAt.toISOString().slice(0, 10)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
