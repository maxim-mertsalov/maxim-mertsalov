import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, LogOut, ShieldCheck } from "lucide-react";
import { getAdminSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="bg-surface flex min-h-dvh flex-col">
      <header className="border-border bg-bg flex h-[54px] items-center justify-between border-b px-5">
        <div className="flex items-center gap-3 text-sm">
          <span className="text-accent">&gt;</span>
          <span className="text-fg">admin</span>
          <span className="text-border">/</span>
          <span className="text-fg-muted">dashboard</span>
        </div>

        <div className="flex items-center gap-4">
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
              <span>logout</span>
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-10">
        <div className="border-border bg-bg rounded-xl border p-6">
          <div className="text-green flex items-center gap-2 text-xs">
            <ShieldCheck className="h-4 w-4" />
            <span>Authenticated as @{session.login} (id: {session.githubId})</span>
          </div>
          <h1 className="text-fg mt-3 text-xl font-normal">Admin Session Active</h1>
          <p className="text-fg-muted mt-2 text-xs leading-relaxed">
            GitHub OAuth and signed httpOnly session verification are working.
            Dashboard, Profile/Timeline editor, and Inbox will be mounted here next.
          </p>

          <div className="mt-6">
            <Link
              href="/"
              className="text-blue hover:text-fg inline-flex items-center gap-1.5 text-xs transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>return to site</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
