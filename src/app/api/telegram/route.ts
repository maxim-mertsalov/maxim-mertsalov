import crypto from "crypto";
import { and, count, eq, gte } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, isDatabaseConfigured } from "@/db";
import { contactMessages } from "@/db/schema";

const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.email("Invalid email address").max(254),
  body: z.string().trim().min(1, "Message is required").max(4000),
  date: z.string().max(100).optional(),
  website: z.string().max(200).optional(),
  startedAt: z.number().optional(),
});

const MIN_SUBMIT_MS = 1500;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 3;

function getClientIpHash(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const rawIp =
    forwarded?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "unknown";
  const salt = process.env.SESSION_SECRET?.trim() || "portfolio-contact-salt";
  return crypto.createHash("sha256").update(`${salt}:${rawIp}`).digest("hex");
}

export async function POST(req: NextRequest) {
  const tgBot = process.env.TG_BOT_KEY?.trim();
  const chatId = process.env.TG_PERSONAL_ID?.trim();
  const dbEnabled = isDatabaseConfigured();

  if (!dbEnabled && (!tgBot || !chatId)) {
    return NextResponse.json(
      { error: "Contact service is not configured" },
      { status: 503 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { name, email, body, date, website, startedAt } = parsed.data;

  if (website && website.trim().length > 0) {
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  if (startedAt && Date.now() - startedAt < MIN_SUBMIT_MS) {
    return NextResponse.json({ error: "Submitted too quickly" }, { status: 429 });
  }

  const ipHash = getClientIpHash(req);

  if (dbEnabled) {
    try {
      const db = getDb();
      const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_MS);
      const [recent] = await db
        .select({ total: count() })
        .from(contactMessages)
        .where(
          and(
            eq(contactMessages.ipHash, ipHash),
            gte(contactMessages.createdAt, windowStart)
          )
        );

      if ((recent?.total ?? 0) >= RATE_LIMIT_MAX) {
        return NextResponse.json(
          { error: "Too many messages. Please wait a few minutes." },
          { status: 429 }
        );
      }
    } catch {
      // Do not block valid messages if rate-limit lookup transiently fails
    }
  }

  let telegramDelivered = false;
  if (tgBot && chatId) {
    const timestamp = date || new Date().toUTCString();
    const text = [
      "--------------------------",
      `Name: ${name}`,
      `Email: ${email}`,
      `Body: ${body}`,
      `Sent: ${timestamp}`,
    ].join("\n");

    try {
      const tgRes = await fetch(
        `https://api.telegram.org/bot${tgBot}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: chatId, text }),
        }
      );
      telegramDelivered = tgRes.ok;
    } catch {
      telegramDelivered = false;
    }
  }

  let savedToDb = false;
  if (dbEnabled) {
    try {
      const db = getDb();
      await db.insert(contactMessages).values({
        name,
        email,
        body,
        ipHash,
        telegramDelivered,
      });
      savedToDb = true;
    } catch {
      savedToDb = false;
    }
  }

  if (!telegramDelivered && !savedToDb) {
    return NextResponse.json(
      { error: "Failed to deliver message" },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true, telegramDelivered, savedToDb }, { status: 200 });
}
