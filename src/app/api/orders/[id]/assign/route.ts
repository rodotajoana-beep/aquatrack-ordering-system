import { NextResponse } from "next/server";
import { getApiUser, unauthorized } from "@/lib/api";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// POST /api/orders/[id]/assign: checks the shape of the request, then calls
// assign_delivery in the database with the user's own session. The database
// decides who may assign and in which order status.
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getApiUser();
  if (!user) return unauthorized();

  const { id } = await params;
  if (!UUID.test(id)) {
    return NextResponse.json({ error: "Invalid order." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be JSON." }, { status: 400 });
  }
  const b = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;

  if (typeof b.deliveryPersonId !== "string" || !UUID.test(b.deliveryPersonId)) {
    return NextResponse.json({ error: "Please choose a delivery person." }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("assign_delivery", {
    p_order_id: id,
    p_delivery_person_id: b.deliveryPersonId,
  });

  if (error) {
    // P0001 = a message written on purpose inside the function.
    if (error.code === "P0001") {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (error.code === "42501") {
      return NextResponse.json({ error: "You are not allowed to do that." }, { status: 403 });
    }
    console.error("assign_delivery failed:", error);
    return NextResponse.json(
      { error: "Could not assign the delivery person. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}