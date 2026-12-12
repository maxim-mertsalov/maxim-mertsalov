import { asc, desc, eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { resumes } from "@/db/schema";
import {
  DEFAULT_RESUME_DOCUMENT,
  hasUnpublishedChanges,
  normalizeResumeDocument,
  resumeDocumentSchema,
} from "@/features/resume/defaults";
import { getAdminSession } from "@/lib/auth";

const createResumeSchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug must use lowercase letters, numbers, and hyphens"),
  isPrimary: z.boolean().default(false),
  isPublic: z.boolean().default(false),
  cloneFromId: z.number().int().positive().optional(),
  data: resumeDocumentSchema.optional(),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const rows = await db
    .select()
    .from(resumes)
    .orderBy(desc(resumes.isPrimary), asc(resumes.id));

  const items = rows.map((row) => ({
    ...row,
    data: normalizeResumeDocument(row.data),
    publishedData: row.publishedData
      ? normalizeResumeDocument(row.publishedData)
      : null,
    hasUnpublishedChanges: hasUnpublishedChanges(row.data, row.publishedData),
  }));

  return NextResponse.json({ resumes: items });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = createResumeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid resume payload" },
      { status: 400 }
    );
  }

  const db = getDb();
  let initialData = parsed.data.data
    ? normalizeResumeDocument(parsed.data.data)
    : structuredClone(DEFAULT_RESUME_DOCUMENT);

  if (parsed.data.cloneFromId) {
    const [source] = await db
      .select()
      .from(resumes)
      .where(eq(resumes.id, parsed.data.cloneFromId))
      .limit(1);
    if (source) {
      initialData = normalizeResumeDocument(source.data);
    }
  }

  try {
    if (parsed.data.isPrimary) {
      await db.update(resumes).set({ isPrimary: false });
    }

    const [created] = await db
      .insert(resumes)
      .values({
        slug: parsed.data.slug,
        name: parsed.data.name,
        isPrimary: parsed.data.isPrimary,
        isPublic: parsed.data.isPublic,
        data: initialData,
        publishedData: null,
        updatedAt: new Date(),
      })
      .returning();

    revalidateTag("resumes", { expire: 0 });
    revalidatePath("/resume");

    return NextResponse.json(
      {
        resume: {
          ...created,
          data: normalizeResumeDocument(created.data),
          publishedData: null,
          hasUnpublishedChanges: true,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to create resume (slug may already exist)" },
      { status: 409 }
    );
  }
}
