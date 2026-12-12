import { eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { siteProfile } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";

const profileSchema = z.object({
  name: z.string().trim().min(1).max(120),
  alternateName: z.string().trim().min(1).max(120),
  handle: z.string().trim().min(1).max(80),
  role: z.string().trim().min(1).max(160),
  tagline: z.string().trim().min(1).max(300),
  summary: z.string().trim().min(1).max(2000),
  location: z.string().trim().min(1).max(120),
  timezone: z.string().trim().min(1).max(80),
  currentWork: z.string().trim().min(1).max(160),
  currentStudy: z.string().trim().min(1).max(160),
  email: z.email().max(254),
  phone: z.string().trim().min(1).max(50),
  avatarUrl: z.string().trim().max(500).nullable().optional(),
  links: z.object({
    github: z.string().trim().url(),
    genubar: z.string().trim().optional(),
    linkedin: z.string().trim().url(),
    telegram: z.string().trim().url(),
    instagram: z.string().trim().optional(),
  }),
  languages: z.array(
    z.object({
      name: z.string().trim().min(1).max(60),
      level: z.string().trim().min(1).max(60),
    })
  ),
  skillGroups: z.array(
    z.object({
      section: z.string().trim().min(1).max(60),
      label: z.string().trim().min(1).max(80),
      items: z.array(
        z.object({
          name: z.string().trim().min(1).max(80),
          note: z.string().trim().max(120),
        })
      ),
    })
  ),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const [row] = await db
    .select()
    .from(siteProfile)
    .where(eq(siteProfile.id, 1))
    .limit(1);

  return NextResponse.json({ profile: row ?? null });
}

export async function PUT(request: NextRequest) {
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

  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid profile data" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const db = getDb();

  const [updated] = await db
    .insert(siteProfile)
    .values({
      id: 1,
      ...data,
      avatarUrl: data.avatarUrl || null,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: siteProfile.id,
      set: {
        ...data,
        avatarUrl: data.avatarUrl || null,
        updatedAt: new Date(),
      },
    })
    .returning();

  revalidateTag("profile", { expire: 0 });
  revalidatePath("/");

  return NextResponse.json({ profile: updated });
}
