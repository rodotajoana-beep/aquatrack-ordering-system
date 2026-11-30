import { getApiUser, notImplemented, unauthorized } from "@/lib/api";

// POST /api/orders: will call supabase.rpc("place_order", ...) with the user's own session.
export async function POST() {
  const user = await getApiUser();
  if (!user) return unauthorized();
  return notImplemented("Placing orders is coming in the next step.");
}