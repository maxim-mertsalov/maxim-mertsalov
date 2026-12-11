import { asc } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db";
import { aboutFiles } from "@/db/schema";
import {
  AboutManager,
  type AdminAboutFileItem,
} from "@/features/admin/about-manager";

export default async function AdminAboutPage() {
  let items: AdminAboutFileItem[] = [];

  if (isDatabaseConfigured()) {
    const db = getDb();
    items = await db
      .select()
      .from(aboutFiles)
      .orderBy(asc(aboutFiles.sortOrder), asc(aboutFiles.id));
  }

  return (
    <div className="mx-auto max-w-4xl">
      <AboutManager initialFiles={items} />
    </div>
  );
}
