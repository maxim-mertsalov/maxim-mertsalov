import { NextRequest, NextResponse } from "next/server";
import {
  buildPdfFilename,
  renderResumePdfBuffer,
} from "@/features/resume/render-pdf";
import { getPrimaryResume } from "@/lib/content";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const resume = await getPrimaryResume();
  const download = request.nextUrl.searchParams.get("download") === "1";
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
