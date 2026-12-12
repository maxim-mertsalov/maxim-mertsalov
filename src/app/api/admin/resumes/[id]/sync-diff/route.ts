import { asc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import {
  projects,
  resumes,
  siteProfile,
  timelineEntries,
} from "@/db/schema";
import {
  normalizeResumeDocument,
  resumeDocumentSchema,
} from "@/features/resume/defaults";
import { buildSiteResumeDiff } from "@/features/resume/sync-diff";
import { getAdminSession } from "@/lib/auth";

async function computeDiff(numericId: number, overrideData?: unknown) {
  const db = getDb();
  const [[resumeRow], [profileRow], timelineRows, projectRows] =
    await Promise.all([
      db.select().from(resumes).where(eq(resumes.id, numericId)).limit(1),
      db.select().from(siteProfile).where(eq(siteProfile.id, 1)).limit(1),
      db
        .select()
        .from(timelineEntries)
        .orderBy(asc(timelineEntries.sortOrder), asc(timelineEntries.id)),
      db
        .select()
        .from(projects)
        .orderBy(asc(projects.sortOrder), asc(projects.id)),
    ]);

  if (!resumeRow) {
    return NextResponse.json({ error: "Resume not found" }, { status: 404 });
  }

  let baseDoc = normalizeResumeDocument(resumeRow.data);
  if (overrideData) {
    const parsed = resumeDocumentSchema.safeParse(overrideData);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid resume payload" },
        { status: 400 }
      );
    }
    baseDoc = normalizeResumeDocument(parsed.data);
  }

  const diff = buildSiteResumeDiff(baseDoc, {
    profile: profileRow ?? null,
    timeline: timelineRows,
    projects: projectRows,
  });

  return NextResponse.json(diff);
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
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid resume ID" }, { status: 400 });
  }

  return computeDiff(numericId);
}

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

  let overrideData: unknown;
  try {
    const body = (await request.json()) as { data?: unknown };
    overrideData = body?.data;
  } catch {
    overrideData = undefined;
  }

  return computeDiff(numericId, overrideData);
}
