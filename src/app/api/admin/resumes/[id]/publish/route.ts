import { put } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { resumes } from "@/db/schema";
import {
  normalizeResumeDocument,
  resumeDocumentSchema,
} from "@/features/resume/defaults";
import {
  buildPdfFilename,
  renderResumePdfBuffer,
} from "@/features/resume/render-pdf";
import { getAdminSession } from "@/lib/auth";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid resume ID" }, { status: 400 });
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

  // Allow optionally passing the latest unsaved draft directly to Publish
  let draftToPublish = normalizeResumeDocument(existing.data);
  try {
    const raw = (await request.json()) as { data?: unknown };
    if (raw?.data) {
      const parsed = resumeDocumentSchema.safeParse(raw.data);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid resume data" },
          { status: 400 }
        );
      }
      draftToPublish = normalizeResumeDocument(parsed.data);
    }
  } catch {
    // Empty body is fine — publish existing saved draft
  }

  // Verify PDF renders cleanly before marking published
  let pdfBuffer: Buffer;
  try {
    pdfBuffer = await renderResumePdfBuffer(draftToPublish);
  } catch (err) {
    return NextResponse.json(
      {
        error: `PDF render failed: ${(err as Error).message || "unknown error"}`,
      },
      { status: 500 }
    );
  }

  let pdfUrl = existing.pdfUrl;
  let uploadedToBlob = false;
  if (process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
    try {
      const filename = buildPdfFilename(draftToPublish.basics.name, existing.slug);
      const blob = await put(`resumes/${existing.slug}-${Date.now()}-${filename}`, pdfBuffer, {
        access: "public",
        contentType: "application/pdf",
      });
      pdfUrl = blob.url;
      uploadedToBlob = true;
    } catch {
      // Keep working via on-demand /resume.pdf rendering if Blob upload fails
    }
  }

  const now = new Date();
  const [updated] = await db
    .update(resumes)
    .set({
      data: draftToPublish,
      publishedData: draftToPublish,
      pdfUrl,
      publishedAt: now,
      updatedAt: now,
    })
    .where(eq(resumes.id, numericId))
    .returning();

  revalidateTag("resumes", { expire: 0 });
  revalidatePath("/resume");
  revalidatePath(`/resume/${updated.slug}`);
  revalidatePath("/resume.pdf");

  return NextResponse.json({
    resume: {
      ...updated,
      data: normalizeResumeDocument(updated.data),
      publishedData: normalizeResumeDocument(updated.publishedData),
      hasUnpublishedChanges: false,
    },
    pdfBytes: pdfBuffer.byteLength,
    uploadedToBlob,
  });
}
