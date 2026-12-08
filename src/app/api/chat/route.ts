import { NextResponse } from "next/server";
import { getApiUser, unauthorized } from "@/lib/api";
import { createClient } from "@/lib/supabase/server";
import { askGroq, NOT_SURE } from "@/lib/ai";
import {
  FALLBACK_ANSWER,
  MAX_PER_MINUTE,
  findAnswer,
  parseChatMessage,
  type FaqForMatch,
} from "@/lib/chat";

// POST /api/chat: the AI (Groq) answers using ONLY active, staff-approved FAQ entries.
// Only the question and the FAQ text are sent to the AI, never customer details.
// If the AI is unavailable, we fall back to the normal FAQ matching.
// Every question and answer is saved in chat_logs for staff to review.
export async function POST(request: Request) {
  const user = await getApiUser();
  if (!user) return unauthorized();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be JSON." }, { status: 400 });
  }

  const parsed = parseChatMessage(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const supabase = await createClient();

  // Limit: at most MAX_PER_MINUTE messages per user per minute, counted from the logs.
  const since = new Date(Date.now() - 60_000).toISOString();
  const recent = await supabase
    .from("chat_logs")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .gte("created_at", since);
  if (recent.error) {
    console.error("chat rate check failed:", recent.error);
    return NextResponse.json({ error: "Could not answer right now. Please try again." }, { status: 500 });
  }
  if ((recent.count ?? 0) >= MAX_PER_MINUTE) {
    return NextResponse.json(
      { error: "You are sending messages too fast. Please wait a minute and try again." },
      { status: 429 },
    );
  }

  // Staff can read hidden entries too, so the filter is explicit.
  const faq = await supabase.from("faq_entries").select("question, answer").eq("is_active", true);
  if (faq.error) {
    console.error("chat faq read failed:", faq.error);
    return NextResponse.json({ error: "Could not answer right now. Please try again." }, { status: 500 });
  }
  const entries = (faq.data ?? []) as FaqForMatch[];

  let answer: string;
  let answered: boolean;

  const ai = await askGroq(parsed.value, entries);
  if (ai === null) {
    // AI not available (no key, error, or timeout): use the normal FAQ matching.
    const found = findAnswer(parsed.value, entries);
    answer = found ?? FALLBACK_ANSWER;
    answered = found !== null;
  } else if (ai.includes(NOT_SURE)) {
    // The answer is not in the approved FAQ: send the customer to staff.
    answer = FALLBACK_ANSWER;
    answered = false;
  } else {
    answer = ai;
    answered = true;
  }

  // The log is for staff review. If saving it fails, the customer still gets the answer.
  const { error: logError } = await supabase
    .from("chat_logs")
    .insert({ user_id: user.id, question: parsed.value, answer });
  if (logError) console.error("chat log failed:", logError);

  return NextResponse.json({ answer, answered });
}