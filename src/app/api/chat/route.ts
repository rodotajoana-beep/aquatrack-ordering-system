import { NextResponse } from "next/server";
import { getApiUser, unauthorized } from "@/lib/api";
import { createClient } from "@/lib/supabase/server";
import {
  FALLBACK_ANSWER,
  MAX_PER_MINUTE,
  findAnswer,
  parseChatMessage,
  type FaqForMatch,
} from "@/lib/chat";

// POST /api/chat: answers from active, staff-approved FAQ entries only. No AI model.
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

  const found = findAnswer(parsed.value, (faq.data ?? []) as FaqForMatch[]);
  const answer = found ?? FALLBACK_ANSWER;

  // The log is for staff review. If saving it fails, the customer still gets the answer.
  const { error: logError } = await supabase
    .from("chat_logs")
    .insert({ user_id: user.id, question: parsed.value, answer });
  if (logError) console.error("chat log failed:", logError);

  return NextResponse.json({ answer, answered: found !== null });
}