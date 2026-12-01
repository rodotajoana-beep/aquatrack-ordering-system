import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/staff-api";
import { faqErrorResponse } from "@/lib/faq-api";
import { parseNewFaq } from "@/lib/faq";

// POST /api/faq: staff add an FAQ entry. Records who added it.
export async function POST(request: Request) {
  const check = await requireStaff();
  if (check.user === null) return check.denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be JSON." }, { status: 400 });
  }

  const parsed = parseNewFaq(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("faq_entries")
    .insert({ ...parsed.value, updated_by: check.user.id })
    .select("id")
    .single();

  if (error) return faqErrorResponse(error, "add");
  return NextResponse.json({ faqId: data.id }, { status: 201 });
}