import { NextResponse } from "next/server";
import { getApiUser, unauthorized } from "@/lib/api";
import { createClient } from "@/lib/supabase/server";
import { STATUS_LABEL } from "@/lib/orders";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// PATCH /api/orders/[id]/status: checks the shape of the request, then calls
// change_order_status in the database with the user's own session. The database
// decides who may do which change. This route is shared by customer, staff and delivery.
export async function PATCH(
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

  if (typeof b.status !== "string" || !Object.keys(STATUS_LABEL).includes(b.status)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const reason = typeof b.reason === "string" ? b.reason.trim() : "";
  if (reason.length > 500) {
    return NextResponse.json({ error: "The reason is too long." }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("change_order_status", {
    p_order_id: id,
    p_new_status: b.status,
    p_reason: reason || null,
  });

  if (error) {
    // P0001 = a message written on purpose inside the function (not allowed, wrong status).
    if (error.code === "P0001") {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (error.code === "42501") {
      return NextResponse.json({ error: "You are not allowed to do that." }, { status: 403 });
    }
    console.error("change_order_status failed:", error);
    return NextResponse.json(
      { error: "Could not update the order. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}