import { NextRequest, NextResponse } from "next/server";
import { deleteContent, updateContent } from "@/lib/content";
import { isChannel, isStatus, isValidDate, isValidEmail } from "@/lib/validate";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });

  const { title, channel, status, scheduled_date, body: contentBody, last_edited_by } = body;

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
  if (!isValidEmail(last_edited_by)) {
    return NextResponse.json({ error: "A valid email is required to save changes" }, { status: 400 });
  }

  const item = await updateContent(id, {
    title: title.trim(),
    channel,
    status,
    scheduled_date: scheduled_date ?? null,
    body: typeof contentBody === "string" ? contentBody : "",
    last_edited_by: last_edited_by.trim(),
  });

  if (!item) return NextResponse.json({ error: "Content not found" }, { status: 404 });
  return NextResponse.json({ item });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const email = body?.email;

  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "A valid email is required to delete content" }, { status: 400 });
  }

  const deleted = await deleteContent(id);
  if (!deleted) return NextResponse.json({ error: "Content not found" }, { status: 404 });

  console.log(`[content] ${id} deleted by ${email.trim()}`);
  return NextResponse.json({ ok: true });
}
