import { asc } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { projects } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { LANGUAGE_COLORS } from "@/lib/github";

const createProjectSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug must use lowercase letters, digits, and hyphens"),
  githubFullName: z.string().trim().max(160).nullable().optional(),
  title: z.string().trim().min(1).max(140),
  titlePrefix: z.string().trim().max(60).nullable().optional(),
  summary: z.string().trim().min(1).max(600),
  content: z.string().max(40_000).nullable().optional(),
  categories: z.array(z.string().trim().min(1).max(40)).default([]),
  stack: z.array(z.string().trim().min(1).max(40)).default([]),
  language: z.string().trim().max(40).nullable().optional(),
  languageColor: z.string().trim().max(20).nullable().optional(),
  status: z.string().trim().min(1).max(30).default("completed"),
  period: z.string().trim().max(60).nullable().optional(),
  repoUrl: z.string().trim().max(400).nullable().optional(),
  liveUrl: z.string().trim().max(400).nullable().optional(),
  previewImage: z.string().trim().max(500).nullable().optional(),
  resumeBullets: z.array(z.string().trim().min(1).max(400)).default([]),
  visible: z.boolean().default(true),
  featured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const rows = await db
    .select()
    .from(projects)
    .orderBy(asc(projects.sortOrder), asc(projects.id));

  return NextResponse.json({ projects: rows });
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

  const parsed = createProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid project data" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const languageColor =
    data.languageColor ||
    (data.language ? LANGUAGE_COLORS[data.language] ?? "#8b949e" : null);

  const db = getDb();
  try {
    const [created] = await db
      .insert(projects)
      .values({
        ...data,
        githubFullName: data.githubFullName || null,
        titlePrefix: data.titlePrefix || null,
        content: data.content || null,
        language: data.language || null,
        languageColor,
        period: data.period || null,
        repoUrl: data.repoUrl || null,
        liveUrl: data.liveUrl || null,
        previewImage: data.previewImage || null,
        updatedAt: new Date(),
      })
      .returning();

    revalidateTag("projects", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/projects");

    return NextResponse.json({ project: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create project (slug or repo may already exist)" },
      { status: 409 }
    );
  }
}
