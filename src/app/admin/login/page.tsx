import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { getAdminSession, isAuthConfigured } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

const ERROR_MESSAGES: Record<string, string> = {
  forbidden: "This GitHub account is not authorized for admin access.",
  invalid_state: "OAuth session expired or invalid state. Please try again.",
  oauth_failed: "GitHub authentication failed. Check OAuth app settings.",
  not_configured:
    "Admin OAuth environment variables are missing (GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, ADMIN_GITHUB_ID, SESSION_SECRET).",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  const { error } = await searchParams;
  const configured = isAuthConfigured();
  const errorMessage = error
    ? ERROR_MESSAGES[error] ?? "Authentication error."
    : !configured
      ? ERROR_MESSAGES.not_configured
      : null;

  return (
    <div className="bg-canvas flex min-h-dvh items-center justify-center px-4">
      <div className="border-border bg-bg w-full max-w-sm rounded-xl border p-6 shadow-2xl">
        <div className="text-fg-subtle text-xs">
          <span className="text-accent">&gt;</span> maxim-mertsalov / admin
        </div>

        <h1 className="text-fg mt-3 text-xl font-normal">Admin Access</h1>
        <p className="text-fg-muted mt-1.5 text-xs leading-relaxed">
          Restricted to the repository owner via GitHub ID verification.
        </p>

        {errorMessage && (
          <div className="border-red/40 bg-red/10 text-red mt-5 flex items-start gap-2 rounded-lg border p-3 text-xs leading-relaxed">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <a
          href="/api/auth/login"
          aria-disabled={!configured}
          className="border-border bg-surface-raised text-fg hover:border-accent/60 hover:bg-hover mt-6 flex w-full items-center justify-center gap-2 rounded-md border px-4 py-2.5 text-sm transition-colors aria-disabled:pointer-events-none aria-disabled:opacity-50"
        >
          <svg className="h-4 w-4 fill-current" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
          </svg>
          <span>Sign in with GitHub</span>
        </a>

        <div className="border-border mt-6 border-t pt-4">
          <Link
            href="/"
            className="text-fg-subtle hover:text-fg inline-flex items-center gap-1.5 text-xs transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>back to portfolio</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
