import { eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { timelineEntries } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";

const patchTimelineSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  hash: z.string().trim().min(4).max(16).optional(),
  ref: z.string().trim().max(60).nullable().optional(),
  kind: z.enum(["work", "education", "project", "milestone"]).optional(),
  period: z.string().trim().min(1).max(80).optional(),
  title: z.string().trim().min(1).max(160).optional(),
  org: z.string().trim().min(1).max(160).optional(),
  summary: z.string().trim().min(1).max(500).optional(),
  highlights: z.array(z.string().trim().min(1).max(400)).optional(),
  stack: z.array(z.string().trim().min(1).max(60)).optional(),
  sortOrder: z.number().int().min(0).optional(),
  visible: z.boolean().optional(),
  showInResume: z.boolean().optional(),
});

function parseId(raw: string): number | null {
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = patchTimelineSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payload" },
      { status: 400 }
    );
  }

  const db = getDb();
  const [updated] = await db
    .update(timelineEntries)
    .set({
      ...parsed.data,
      updatedAt: new Date(),
    })
    .where(eq(timelineEntries.id, id))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  revalidateTag("timeline", { expire: 0 });
  revalidatePath("/");

  return NextResponse.json({ entry: updated });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const db = getDb();
  const [deleted] = await db
    .delete(timelineEntries)
    .where(eq(timelineEntries.id, id))
    .returning();

  if (!deleted) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  revalidateTag("timeline", { expire: 0 });
  revalidatePath("/");

  return NextResponse.json({ ok: true });
}
