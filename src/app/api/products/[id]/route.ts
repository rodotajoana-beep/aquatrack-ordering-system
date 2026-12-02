import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { staffOnly, productErrorResponse } from "@/lib/staff-api";
import { parseProductUpdate } from "@/lib/product-input";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// PATCH /api/products/[id]: staff edit a product, or deactivate or reactivate it.
// Products are never deleted, because past orders refer to them.
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await staffOnly();
  if (denied) return denied;

  const { id } = await params;
  if (!UUID.test(id)) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be JSON." }, { status: 400 });
  }

  const parsed = parseProductUpdate(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .update(parsed.value)
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) return productErrorResponse(error, "update");
  if (!data) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}