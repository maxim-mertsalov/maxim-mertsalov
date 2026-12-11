import { desc } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db";
import { contactMessages } from "@/db/schema";
import { InboxList, type InboxMessageItem } from "@/features/admin/inbox-list";

export default async function AdminInboxPage() {
  let items: InboxMessageItem[] = [];

  if (isDatabaseConfigured()) {
    const db = getDb();
    const rows = await db
      .select()
      .from(contactMessages)
      .orderBy(desc(contactMessages.createdAt));

    items = rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      body: row.body,
      telegramDelivered: row.telegramDelivered,
      isRead: row.isRead,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-fg text-2xl font-normal">Inbox</h1>
        <p className="text-fg-muted mt-1 text-xs">
          Archived submissions from _contact_me. Rate-limited per IP hash (3 / 10 min).
        </p>
      </div>

      <InboxList initialMessages={items} />
    </div>
  );
}
