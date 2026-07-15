import { NextRequest, NextResponse } from "next/server";
import { createContent, listContent } from "@/lib/content";
import { isChannel, isStatus, isValidDate, isValidEmail } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function GET() {
  const items = await listContent();
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });

  const { title, channel, status, scheduled_date, body: contentBody, created_by } = body;

  if (typeof title !== "string" || !title.trim()) {
    return NextResponse.json({ error: "title is required" }, { status: 400 });
  }
  if (!isChannel(channel)) {
    return NextResponse.json({ error: "channel must be blog, linkedin, or email" }, { status: 400 });
  }
  if (!isStatus(status)) {
    return NextResponse.json({ error: "status must be draft, scheduled, or published" }, { status: 400 });
  }
  if (scheduled_date != null && !isValidDate(scheduled_date)) {
    return NextResponse.json({ error: "scheduled_date must be YYYY-MM-DD" }, { status: 400 });
  }
  if (!isValidEmail(created_by)) {
    return NextResponse.json({ error: "A valid email is required to create content" }, { status: 400 });
  }

  const item = await createContent({
    title: title.trim(),
    channel,
    status,
    scheduled_date: scheduled_date ?? null,
    body: typeof contentBody === "string" ? contentBody : "",
    created_by: created_by.trim(),
  });

  return NextResponse.json({ item }, { status: 201 });
}
