import type { Metadata } from "next";
import { count, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb, isDatabaseConfigured } from "@/db";
import { contactMessages } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { AdminShell } from "@components/admin/admin-shell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  let unreadCount = 0;
  if (isDatabaseConfigured()) {
    try {
      const db = getDb();
      const [row] = await db
        .select({ total: count() })
        .from(contactMessages)
        .where(eq(contactMessages.isRead, false));
      unreadCount = row?.total ?? 0;
    } catch {
      unreadCount = 0;
    }
  }

  return (
    <AdminShell session={session} unreadCount={unreadCount}>
      {children}
    </AdminShell>
  );
}
