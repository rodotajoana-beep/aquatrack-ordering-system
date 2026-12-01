import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { staffOnly, productErrorResponse } from "@/lib/staff-api";
import { parseNewProduct } from "@/lib/product-input";

// POST /api/products: staff add a product. The new product starts as active.
export async function POST(request: Request) {
  const denied = await staffOnly();
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be JSON." }, { status: 400 });
  }

  const parsed = parseNewProduct(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .insert({ ...parsed.value, is_active: true })
    .select("id")
    .single();

  if (error) return productErrorResponse(error, "add");
  return NextResponse.json({ productId: data.id }, { status: 201 });
}