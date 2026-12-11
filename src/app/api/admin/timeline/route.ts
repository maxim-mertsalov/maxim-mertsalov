import { asc } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { timelineEntries } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";

const createTimelineSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens"),
  hash: z.string().trim().min(4).max(16),
  ref: z.string().trim().max(60).nullable().optional(),
  kind: z.enum(["work", "education", "project", "milestone"]).default("work"),
  period: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(160),
  org: z.string().trim().min(1).max(160),
  summary: z.string().trim().min(1).max(500),
  highlights: z.array(z.string().trim().min(1).max(400)).default([]),
  stack: z.array(z.string().trim().min(1).max(60)).default([]),
  sortOrder: z.number().int().min(0).default(0),
  visible: z.boolean().default(true),
  showInResume: z.boolean().default(false),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const rows = await db
    .select()
    .from(timelineEntries)
    .orderBy(asc(timelineEntries.sortOrder), asc(timelineEntries.id));

  return NextResponse.json({ entries: rows });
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

  const parsed = createTimelineSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid timeline entry" },
      { status: 400 }
    );
  }

  const db = getDb();
  try {
    const [created] = await db
      .insert(timelineEntries)
      .values({
        ...parsed.data,
        ref: parsed.data.ref || null,
        updatedAt: new Date(),
      })
      .returning();

    revalidateTag("timeline", { expire: 0 });
    revalidatePath("/");

    return NextResponse.json({ entry: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create entry (slug may already exist)" },
      { status: 409 }
    );
  }
}
