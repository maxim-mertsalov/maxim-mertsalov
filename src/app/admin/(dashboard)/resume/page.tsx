import { asc, desc } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db";
import { resumes } from "@/db/schema";
import {
  ResumeEditorWorkspace,
  type AdminResumeRecord,
} from "@/features/admin/resume/resume-workspace";
import {
  DEFAULT_RESUME_DOCUMENT,
  hasUnpublishedChanges,
  normalizeResumeDocument,
} from "@/features/resume/defaults";

const FALLBACK_RECORD: AdminResumeRecord = {
  id: 0,
  slug: "local-draft",
  name: "Local Draft",
  isPrimary: true,
  isPublic: false,
  data: DEFAULT_RESUME_DOCUMENT,
  publishedData: null,
  pdfUrl: null,
  publishedAt: null,
  updatedAt: new Date(0).toISOString(),
  hasUnpublishedChanges: true,
};

export default async function AdminResumePage() {
  let items: AdminResumeRecord[] = [];
  let dbOffline = !isDatabaseConfigured();

  if (!dbOffline) {
    try {
      const db = getDb();
      const rows = await db
        .select()
        .from(resumes)
        .orderBy(desc(resumes.isPrimary), asc(resumes.id));

      items = rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        name: row.name,
        isPrimary: row.isPrimary,
        isPublic: row.isPublic,
        data: normalizeResumeDocument(row.data),
        publishedData: row.publishedData
          ? normalizeResumeDocument(row.publishedData)
          : null,
        pdfUrl: row.pdfUrl,
        publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
        updatedAt: row.updatedAt.toISOString(),
        hasUnpublishedChanges: hasUnpublishedChanges(row.data, row.publishedData),
      }));
    } catch {
      dbOffline = true;
    }
  }

  if (items.length === 0) {
    items = [FALLBACK_RECORD];
  }

  return (
    <ResumeEditorWorkspace initialResumes={items} dbOffline={dbOffline} />
  );
}
