import { getApiUser, notImplemented, unauthorized } from "@/lib/api";

// PATCH /api/orders/[id]/status: will call supabase.rpc("change_order_status", ...).
export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getApiUser();
  if (!user) return unauthorized();
  const { id } = await params;
  return notImplemented(`Changing the status of order ${id} is coming in the next step.`);
}