import { renderToBuffer } from "@react-pdf/renderer";
import type { ResumeDocument } from "@/db/schema";
import { ResumePdfDocument } from "./pdf-document";

export async function renderResumePdfBuffer(
  data: ResumeDocument
): Promise<Buffer> {
  return renderToBuffer(<ResumePdfDocument data={data} />);
}

export function buildPdfFilename(name: string, slug: string): string {
  const cleanName = name
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const base = cleanName || "Maksym-Mertsalov";
  return slug === "master" ? `${base}-Resume.pdf` : `${base}-Resume-${slug}.pdf`;
}
