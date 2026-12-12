import { eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { projects } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { LANGUAGE_COLORS } from "@/lib/github";

const patchProjectSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  title: z.string().trim().min(1).max(140).optional(),
  titlePrefix: z.string().trim().max(60).nullable().optional(),
  summary: z.string().trim().min(1).max(600).optional(),
  content: z.string().max(40_000).nullable().optional(),
  categories: z.array(z.string().trim().min(1).max(40)).optional(),
  stack: z.array(z.string().trim().min(1).max(40)).optional(),
  language: z.string().trim().max(40).nullable().optional(),
  languageColor: z.string().trim().max(20).nullable().optional(),
  status: z.string().trim().min(1).max(30).optional(),
  period: z.string().trim().max(60).nullable().optional(),
  repoUrl: z.string().trim().max(400).nullable().optional(),
  liveUrl: z.string().trim().max(400).nullable().optional(),
  previewImage: z.string().trim().max(500).nullable().optional(),
  resumeBullets: z.array(z.string().trim().min(1).max(400)).optional(),
  visible: z.boolean().optional(),
  featured: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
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

  const parsed = patchProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payload" },
      { status: 400 }
    );
  }

  const patch = { ...parsed.data };
  if (patch.language !== undefined && patch.languageColor === undefined) {
    patch.languageColor = patch.language
      ? LANGUAGE_COLORS[patch.language] ?? "#8b949e"
      : null;
  }

  const db = getDb();
  const [updated] = await db
    .update(projects)
    .set({
      ...patch,
      updatedAt: new Date(),
    })
    .where(eq(projects.id, id))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  revalidateTag("projects", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath(`/projects/${updated.slug}`);

  return NextResponse.json({ project: updated });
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
    .delete(projects)
    .where(eq(projects.id, id))
    .returning();

  if (!deleted) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  revalidateTag("projects", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/projects");

  return NextResponse.json({ ok: true });
}
