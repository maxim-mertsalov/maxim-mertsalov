import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  normalizeResumeDocument,
  resumeDocumentSchema,
} from "@/features/resume/defaults";
import {
  buildPdfFilename,
  renderResumePdfBuffer,
} from "@/features/resume/render-pdf";
import { getAdminSession } from "@/lib/auth";

export const runtime = "nodejs";

const renderPayloadSchema = z.object({
  slug: z.string().max(80).optional(),
  data: resumeDocumentSchema,
});

/**
 * Stateless admin PDF renderer: works even if Neon Postgres and Vercel Blob are offline.
 */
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

  const parsed = renderPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid resume payload" },
      { status: 400 }
    );
  }

  const normalized = normalizeResumeDocument(parsed.data.data);
  const filename = buildPdfFilename(
    normalized.basics.name,
    parsed.data.slug || "draft"
  );

  try {
    const buffer = await renderResumePdfBuffer(normalized);
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: `PDF render failed: ${(err as Error).message || "unknown"}` },
      { status: 500 }
    );
  }
}
