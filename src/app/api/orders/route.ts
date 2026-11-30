import { NextResponse } from "next/server";
import { getApiUser, unauthorized } from "@/lib/api";
import { createClient } from "@/lib/supabase/server";
import { parsePlaceOrder } from "@/lib/order-input";

// POST /api/orders: checks the input, then calls the place_order function in the
// database with the user's own session. The database decides prices, stock and the fee.
export async function POST(request: Request) {
  const user = await getApiUser();
  if (!user) return unauthorized();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be JSON." }, { status: 400 });
  }

  const parsed = parsePlaceOrder(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const o = parsed.value;

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("place_order", {
    p_order_type: o.orderType,
    p_items: o.items,
    p_idempotency_key: o.idempotencyKey,
    p_address: o.address,
    p_phone: o.phone,
    p_date: o.date,
    p_slot: o.slot,
  });

  if (error) {
    // P0001 = a message written on purpose in place_order (stock, add-ons, wrong role).
    // Any other database error is logged and hidden behind a generic message.
    if (error.code === "P0001") {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("place_order failed:", error);
    return NextResponse.json(
      { error: "Could not place the order. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json({ orderId: data }, { status: 201 });
}