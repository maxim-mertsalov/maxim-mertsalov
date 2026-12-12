import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { resumes } from "@/db/schema";
import { normalizeResumeDocument } from "@/features/resume/defaults";
import {
  buildPdfFilename,
  renderResumePdfBuffer,
} from "@/features/resume/render-pdf";
import { getAdminSession } from "@/lib/auth";
import { getPublicResumeBySlug } from "@/lib/content";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const download = request.nextUrl.searchParams.get("download") === "1";
  const isDraft = request.nextUrl.searchParams.get("draft") === "1";

  if (isDraft) {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database not configured" },
        { status: 503 }
      );
    }

    const db = getDb();
    const [row] = await db
      .select()
      .from(resumes)
      .where(eq(resumes.slug, slug))
      .limit(1);

    if (!row) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 });
    }

    const doc = normalizeResumeDocument(row.data);
    const filename = buildPdfFilename(doc.basics.name, `${row.slug}-draft`);
    const buffer = await renderResumePdfBuffer(doc);

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const resume = await getPublicResumeBySlug(slug);
  if (!resume) {
    return NextResponse.json({ error: "Resume not found" }, { status: 404 });
  }

  const filename = buildPdfFilename(resume.data.basics.name, resume.slug);
  const buffer = await renderResumePdfBuffer(resume.data);

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${filename}"`,
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
