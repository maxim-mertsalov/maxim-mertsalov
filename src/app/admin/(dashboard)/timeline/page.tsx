import { asc } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db";
import { timelineEntries } from "@/db/schema";
import {
  TimelineEditor,
  type AdminTimelineItem,
} from "@/features/admin/timeline-editor";

export default async function AdminTimelinePage() {
  let items: AdminTimelineItem[] = [];

  if (isDatabaseConfigured()) {
    const db = getDb();
    items = await db
      .select()
      .from(timelineEntries)
      .orderBy(asc(timelineEntries.sortOrder), asc(timelineEntries.id));
  }

  return (
    <div className="mx-auto max-w-4xl">
      <TimelineEditor initialEntries={items} />
    </div>
  );
}
