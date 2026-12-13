import { del, list } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";

const ALLOWED_PREFIXES = new Set(["projects/", "resume/"]);

const deleteSchema = z.object({
  url: z.string().url(),
});

function isVercelBlobUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname.endsWith(".public.blob.vercel-storage.com")
    );
  } catch {
    return false;
  }
}

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
    return NextResponse.json({ configured: false, blobs: [] });
  }

  const rawPrefix = request.nextUrl.searchParams.get("prefix") ?? "";
  const prefix = ALLOWED_PREFIXES.has(rawPrefix) ? rawPrefix : undefined;

  try {
    const result = await list({ limit: 100, prefix });
    const blobs = [...result.blobs]
      .sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime())
      .map((blob) => ({
        url: blob.url,
        pathname: blob.pathname,
        size: blob.size,
        uploadedAt: blob.uploadedAt.toISOString(),
      }));

    return NextResponse.json({ configured: true, blobs });
  } catch (err) {
    console.error("Failed to list Vercel Blobs:", err);
    return NextResponse.json(
      { error: "Failed to load media library" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
    return NextResponse.json(
      { error: "BLOB_READ_WRITE_TOKEN is not configured" },
      { status: 503 }
    );
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = deleteSchema.safeParse(body);
  if (!parsed.success || !isVercelBlobUrl(parsed.data.url)) {
    return NextResponse.json({ error: "Invalid blob URL" }, { status: 400 });
  }

  try {
    await del(parsed.data.url);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Failed to delete Vercel Blob:", err);
    return NextResponse.json(
      { error: "Failed to delete media file" },
      { status: 500 }
    );
  }
}
