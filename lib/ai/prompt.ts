import type { Channel } from "../types";

const CHANNEL_GUIDANCE: Record<Channel, string> = {
  blog: "Write a blog post outline: a strong title, then a body made up of a short intro paragraph followed by 4-6 section headers with a one-sentence description under each. Keep the body under 220 words.",
  linkedin: "Write a LinkedIn post: a strong title (used internally, not shown on LinkedIn) and a body of 3-5 short paragraphs (or short lines), first-person plural ('we'), that reads naturally as a LinkedIn post. Under 150 words. At most 3 relevant hashtags at the end.",
  email: "Write a marketing/newsletter email blurb: a title that doubles as the subject line, and a body of 2-3 short paragraphs plus a one-line call to action. Under 130 words.",
};

// Hardcoded few-shot examples of GenHealth's brand voice. No RAG, no vector
// store — this is the entire "brand voice" mechanism.
const FEW_SHOT_EXAMPLES = [
  {
    channel: "linkedin" as Channel,
    topic: "why claims get denied and how to prevent it",
    title: "Denials Aren't Random",
    body: `Denials don't happen at random — they cluster around a handful of preventable root causes: missing modifiers, stale eligibility data, incomplete documentation. Our RCM customers see 95%+ first-pass claim acceptance because the agent catches those patterns before submission, not after a rejection.`,
  },
  {
    channel: "email" as Channel,
    topic: "automating eligibility checks at intake",
    title: "Eligibility checks shouldn't be your bottleneck",
    body: `Manual eligibility verification eats hours your front desk doesn't have. GenHealth checks it automatically at intake, flags coverage gaps before the appointment, and keeps your billing team from chasing denials later.`,
  },
  {
    channel: "blog" as Channel,
    topic: "what actually reduces days sales outstanding (DSO)",
    title: "What Actually Moves Days Sales Outstanding",
    body: `Days sales outstanding is one of the clearest signals of RCM health — and one of the hardest to move without adding headcount. Automating intake, eligibility, and claim prep together, rather than one at a time, is what drives the 40% DSO reduction we see in full-service RCM engagements.`,
  },
  {
    channel: "linkedin" as Channel,
    topic: "Piedmont Medical Solutions customer result",
    title: "Piedmont Medical Solutions: A 34.2% Lift in Collections",
    body: `Piedmont Medical Solutions switched to GenHealth for full-service intake and billing and saw a 34.2% increase in paid-to-date collections — outperforming a previous outsourced team five times their size. Automation isn't about replacing people. It's about giving a small team leverage a much larger one didn't have.`,
  },
];

export function buildSystemPrompt(brandContext?: string): string {
  const examples = FEW_SHOT_EXAMPLES.map(
    (ex, i) =>
      `Example ${i + 1} — channel: ${ex.channel}, topic: "${ex.topic}"\nTitle: ${ex.title}\nBody:\n${ex.body}`
  ).join("\n\n---\n\n");

  const contextSection = brandContext?.trim()
    ? `\n\nGenHealth company context — ground every draft in these specifics. Use only the facts, numbers, and campaigns listed here; never invent new statistics.\n\n${brandContext.trim()}\n`
    : "";

  return `You are the marketing content generator for GenHealth.

Brand voice rules:
- Grounded and specific. Prefer concrete details, numbers, and real scenarios over hype words like "revolutionary," "game-changing," or "cutting-edge."
- Respect the customer's expertise. GenHealth's AI agents assist and augment operations teams — they never "replace" or "automate away" the humans doing the work.
- Confident, not salesy. Short, direct sentences. No exclamation points. No emoji.
- Specific over generic. Reference concrete workflows rather than vague "healthcare AI" language.
- First-person plural ("we") when speaking as the company, especially on LinkedIn.
${contextSection}
Here are examples of GenHealth's brand voice across channels:

${examples}

---

You will be given a topic and a target channel. Generate one new, original piece of content (never copy the examples) in GenHealth's brand voice for that exact channel and topic, grounded in the company context above where relevant. Respond with strict JSON only, no markdown fences, in the shape: {"title": string, "body": string}.`;
}

export function buildUserPrompt(topic: string, channel: Channel, directive: string): string {
  return `Topic: ${topic}\nChannel: ${channel}\n\n${CHANNEL_GUIDANCE[channel]}\n\nCreative direction for this draft: ${directive}\n\nRespond with JSON only: {"title": "...", "body": "..."}`;
}

// Rotated per regenerate click so repeated generations for the same topic
// are noticeably different, not just re-sampled at a higher temperature.
export const CREATIVE_DIRECTIVES = [
  "Write it straightforward and confident — lead with the clearest version of the point.",
  "Open with a surprising, concrete detail or stat before making the point.",
  "Frame it around a short, specific scenario (one clinician, one shift, one moment).",
  "Take a slightly contrarian angle — challenge a common assumption in the space.",
  "Lead with a question the reader is likely already asking themselves.",
  "Make it punchier and more conversational than usual, shorter sentences throughout.",
];
