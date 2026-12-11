import { eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { aboutFiles } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";

const annotationSchema = z.object({
  line: z.number().int().min(1).max(2000),
  label: z.string().trim().min(1).max(60),
  body: z.string().trim().min(1).max(600),
  href: z.string().trim().max(300).optional(),
});

const patchAboutFileSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-zA-Z0-9._/-]+$/)
    .optional(),
  folder: z.string().trim().min(1).max(40).optional(),
  title: z.string().trim().min(1).max(80).optional(),
  language: z.string().trim().min(1).max(24).optional(),
  sourceMode: z.enum(["generated", "custom"]).optional(),
  content: z.string().max(40_000).optional(),
  notes: z.array(annotationSchema).optional(),
  sortOrder: z.number().int().min(0).optional(),
  visible: z.boolean().optional(),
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

  const parsed = patchAboutFileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payload" },
      { status: 400 }
    );
  }

  const db = getDb();
  const [updated] = await db
    .update(aboutFiles)
    .set({
      ...parsed.data,
      updatedAt: new Date(),
    })
    .where(eq(aboutFiles.id, id))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  revalidateTag("about", { expire: 0 });
  revalidatePath("/about");

  return NextResponse.json({ file: updated });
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
    .delete(aboutFiles)
    .where(eq(aboutFiles.id, id))
    .returning();

  if (!deleted) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  revalidateTag("about", { expire: 0 });
  revalidatePath("/about");

  return NextResponse.json({ ok: true });
}
