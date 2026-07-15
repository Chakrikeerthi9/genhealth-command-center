import { readFile } from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { isChannel } from "@/lib/validate";
import { buildSystemPrompt, buildUserPrompt, CREATIVE_DIRECTIVES } from "@/lib/ai/prompt";

const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";
const BRAND_CONTEXT_PATH = path.join(process.cwd(), "data", "genhealth-brand-context.md");

// Cached across warm serverless invocations — it's a static file checked
// into the repo, not something that changes per-request.
let brandContextCache: string | null = null;

async function loadBrandContext(): Promise<string> {
  if (brandContextCache !== null) return brandContextCache;
  try {
    brandContextCache = await readFile(BRAND_CONTEXT_PATH, "utf-8");
  } catch (err) {
    console.error("[generate] Failed to read genhealth-brand-context.md", err);
    brandContextCache = "";
  }
  return brandContextCache;
}

export async function POST(req: NextRequest) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ error: "OPENAI_API_KEY is not configured" }, { status: 500 });
  }

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });

  const { topic, channel, generateCount, temperature } = body;

  if (typeof topic !== "string" || !topic.trim()) {
    return NextResponse.json({ error: "topic is required" }, { status: 400 });
  }
  if (!isChannel(channel)) {
    return NextResponse.json({ error: "channel must be blog, linkedin, or email" }, { status: 400 });
  }

  const count = Number.isFinite(generateCount) ? Math.max(0, Math.min(generateCount, 10)) : 0;
  // 0.7 on the first generate, 0.95 on every regenerate after that.
  const finalTemperature = typeof temperature === "number" ? temperature : count === 0 ? 0.7 : 0.95;
  const directive = CREATIVE_DIRECTIVES[count % CREATIVE_DIRECTIVES.length];

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const brandContext = await loadBrandContext();

  try {
    const response = await openai.chat.completions.create({
      model: MODEL,
      max_completion_tokens: 700,
      temperature: finalTemperature,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: buildSystemPrompt(brandContext) },
        { role: "user", content: buildUserPrompt(topic.trim(), channel, directive) },
      ],
    });

    const raw = response.choices[0]?.message?.content ?? "";
    const parsed = parseGenerated(raw);

    if (!parsed) {
      return NextResponse.json({ error: "Model did not return valid content" }, { status: 502 });
    }

    return NextResponse.json({
      title: parsed.title,
      body: parsed.body,
      meta: { temperature: finalTemperature, directive },
    });
  } catch (err) {
    console.error("[generate] OpenAI API error", err);
    return NextResponse.json({ error: "Generation failed" }, { status: 502 });
  }
}

function parseGenerated(raw: string): { title: string; body: string } | null {
  const cleaned = raw.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  try {
    const obj = JSON.parse(cleaned);
    if (typeof obj.title === "string" && typeof obj.body === "string") {
      return { title: obj.title.trim(), body: obj.body.trim() };
    }
  } catch {
    // fall through
  }
  return null;
}
