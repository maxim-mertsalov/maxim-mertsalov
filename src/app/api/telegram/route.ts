import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.email("Invalid email address").max(254),
  body: z.string().trim().min(1, "Message is required").max(4000),
  date: z.string().max(100).optional(),
  website: z.string().max(200).optional(),
  startedAt: z.number().optional(),
});

const MIN_SUBMIT_MS = 1500;

export async function POST(req: NextRequest) {
  const tgBot = process.env.TG_BOT_KEY;
  const chatId = process.env.TG_PERSONAL_ID;

  if (!tgBot || !chatId) {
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

  const timestamp = date || new Date().toUTCString();
  const text = [
    "--------------------------",
    `Name: ${name}`,
    `Email: ${email}`,
    `Body: ${body}`,
    `Sent: ${timestamp}`,
  ].join("\n");

  const response = await fetch(
    `https://api.telegram.org/bot${tgBot}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
      }),
    }
  );

  if (!response.ok) {
    return NextResponse.json(
      { error: "Failed to deliver message" },
      { status: 502 }
    );
  }

  const data = await response.json();
  return NextResponse.json({ ok: true, data }, { status: 200 });
}
