import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/staff-api";
import { faqErrorResponse } from "@/lib/faq-api";
import { parseFaqUpdate } from "@/lib/faq";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NOT_FOUND = { error: "FAQ entry not found." };

// PATCH /api/faq/[id]: staff edit an entry, or hide or show it. Records who and when.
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

  const parsed = parseFaqUpdate(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("faq_entries")
    .update({
      ...parsed.value,
      updated_by: check.user.id,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) return faqErrorResponse(error, "update");
  if (!data) return NextResponse.json(NOT_FOUND, { status: 404 });
  return NextResponse.json({ ok: true });
}

// DELETE /api/faq/[id]: staff delete an entry for good. FAQ entries have no history
// behind them, so unlike products they can be deleted.
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const check = await requireStaff();
  if (check.user === null) return check.denied;

  const { id } = await params;
  if (!UUID.test(id)) return NextResponse.json(NOT_FOUND, { status: 404 });

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("faq_entries")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) return faqErrorResponse(error, "delete");
  if (!data) return NextResponse.json(NOT_FOUND, { status: 404 });
  return NextResponse.json({ ok: true });
}