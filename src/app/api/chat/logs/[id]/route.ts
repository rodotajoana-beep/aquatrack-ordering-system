import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/staff-api";
import { parseFlagUpdate } from "@/lib/chat-logs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NOT_FOUND = { error: "Chat log not found." };

// PATCH /api/chat/logs/[id]: staff flag a chatbot answer for review, or remove the flag.
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const check = await requireStaff();
  if (check.user === null) return check.denied;

  const { id } = await params;
  if (!UUID.test(id)) return NextResponse.json(NOT_FOUND, { status: 404 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be JSON." }, { status: 400 });
  }

  const parsed = parseFlagUpdate(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("chat_logs")
    .update({ flagged: parsed.value })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    if (error.code === "42501") {
      return NextResponse.json(
        { error: "You do not have permission to flag chat logs." },
        { status: 403 },
      );
    }
    console.error("Chat log flag failed:", error);
    return NextResponse.json(
      { error: "Could not update the chat log. Please try again." },
      { status: 500 },
    );
  }
  if (!data) return NextResponse.json(NOT_FOUND, { status: 404 });
  return NextResponse.json({ ok: true });
}