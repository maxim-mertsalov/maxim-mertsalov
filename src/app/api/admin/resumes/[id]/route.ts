import { eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { resumes } from "@/db/schema";
import {
  hasUnpublishedChanges,
  normalizeResumeDocument,
  resumeDocumentSchema,
} from "@/features/resume/defaults";
import { getAdminSession } from "@/lib/auth";

const updateResumeSchema = z.object({
  action: z.enum(["save", "revert"]).optional(),
  name: z.string().trim().min(1).max(120).optional(),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Invalid slug")
    .optional(),
  isPrimary: z.boolean().optional(),
  isPublic: z.boolean().optional(),
  data: resumeDocumentSchema.optional(),
});

function parseId(raw: string): number | null {
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const numericId = parseId(id);
  if (!numericId) {
    return NextResponse.json({ error: "Invalid resume ID" }, { status: 400 });
  }

  const db = getDb();
  const [row] = await db
    .select()
    .from(resumes)
    .where(eq(resumes.id, numericId))
    .limit(1);

  if (!row) {
    return NextResponse.json({ error: "Resume not found" }, { status: 404 });
  }

  return NextResponse.json({
    resume: {
      ...row,
      data: normalizeResumeDocument(row.data),
      publishedData: row.publishedData
        ? normalizeResumeDocument(row.publishedData)
        : null,
      hasUnpublishedChanges: hasUnpublishedChanges(row.data, row.publishedData),
    },
  });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const numericId = parseId(id);
  if (!numericId) {
    return NextResponse.json({ error: "Invalid resume ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = updateResumeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid resume payload" },
      { status: 400 }
    );
  }

  const db = getDb();
  const [existing] = await db
    .select()
    .from(resumes)
    .where(eq(resumes.id, numericId))
    .limit(1);

  if (!existing) {
    return NextResponse.json({ error: "Resume not found" }, { status: 404 });
  }

  if (parsed.data.action === "revert") {
    if (!existing.publishedData) {
      return NextResponse.json(
        { error: "No published version to revert to" },
        { status: 400 }
      );
    }

    const [reverted] = await db
      .update(resumes)
      .set({
        data: normalizeResumeDocument(existing.publishedData),
        updatedAt: new Date(),
      })
      .where(eq(resumes.id, numericId))
      .returning();

    return NextResponse.json({
      resume: {
        ...reverted,
        data: normalizeResumeDocument(reverted.data),
        publishedData: reverted.publishedData
          ? normalizeResumeDocument(reverted.publishedData)
          : null,
        hasUnpublishedChanges: false,
      },
    });
  }

  try {
    if (parsed.data.isPrimary) {
      await db.update(resumes).set({ isPrimary: false });
    }

    const [updated] = await db
      .update(resumes)
      .set({
        ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
        ...(parsed.data.slug !== undefined ? { slug: parsed.data.slug } : {}),
        ...(parsed.data.isPrimary !== undefined
          ? { isPrimary: parsed.data.isPrimary }
          : {}),
        ...(parsed.data.isPublic !== undefined
          ? { isPublic: parsed.data.isPublic }
          : {}),
        ...(parsed.data.data !== undefined
          ? { data: normalizeResumeDocument(parsed.data.data) }
          : {}),
        updatedAt: new Date(),
      })
      .where(eq(resumes.id, numericId))
      .returning();

    // Only invalidate public cache when visibility or primary status changes
    if (
      parsed.data.isPrimary !== undefined ||
      parsed.data.isPublic !== undefined ||
      parsed.data.slug !== undefined
    ) {
      revalidateTag("resumes", { expire: 0 });
      revalidatePath("/resume");
      revalidatePath(`/resume/${updated.slug}`);
      revalidatePath("/resume.pdf");
    }

    return NextResponse.json({
      resume: {
        ...updated,
        data: normalizeResumeDocument(updated.data),
        publishedData: updated.publishedData
          ? normalizeResumeDocument(updated.publishedData)
          : null,
        hasUnpublishedChanges: hasUnpublishedChanges(
          updated.data,
          updated.publishedData
        ),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to update resume (slug may conflict)" },
      { status: 409 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const numericId = parseId(id);
  if (!numericId) {
    return NextResponse.json({ error: "Invalid resume ID" }, { status: 400 });
  }

  const db = getDb();
  const all = await db.select({ id: resumes.id }).from(resumes);
  if (all.length <= 1) {
    return NextResponse.json(
      { error: "Cannot delete the last remaining resume" },
      { status: 400 }
    );
  }

  const [deleted] = await db
    .delete(resumes)
    .where(eq(resumes.id, numericId))
    .returning();

  if (!deleted) {
    return NextResponse.json({ error: "Resume not found" }, { status: 404 });
  }

  revalidateTag("resumes", { expire: 0 });
  revalidatePath("/resume");
  revalidatePath(`/resume/${deleted.slug}`);
  revalidatePath("/resume.pdf");

  return NextResponse.json({ deleted: true });
}
