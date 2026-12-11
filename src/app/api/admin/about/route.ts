import { asc } from "drizzle-orm";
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

const createAboutFileSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-zA-Z0-9._/-]+$/, "Invalid file path"),
  folder: z.string().trim().min(1).max(40),
  title: z.string().trim().min(1).max(80),
  language: z.string().trim().min(1).max(24).default("md"),
  sourceMode: z.enum(["generated", "custom"]).default("custom"),
  content: z.string().max(40_000).default(""),
  notes: z.array(annotationSchema).default([]),
  sortOrder: z.number().int().min(0).default(0),
  visible: z.boolean().default(true),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const rows = await db
    .select()
    .from(aboutFiles)
    .orderBy(asc(aboutFiles.sortOrder), asc(aboutFiles.id));

  return NextResponse.json({ files: rows });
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

  const parsed = createAboutFileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid file data" },
      { status: 400 }
    );
  }

  const db = getDb();
  try {
    const [created] = await db
      .insert(aboutFiles)
      .values({
        ...parsed.data,
        updatedAt: new Date(),
      })
      .returning();

    revalidateTag("about", { expire: 0 });
    revalidatePath("/about");

    return NextResponse.json({ file: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create file (slug may already exist)" },
      { status: 409 }
    );
  }
}
