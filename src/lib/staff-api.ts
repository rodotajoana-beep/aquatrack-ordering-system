import { NextResponse } from "next/server";
import { getApiUser, unauthorized } from "@/lib/api";
import { createClient } from "@/lib/supabase/server";

// Returns an error response if the caller is not logged-in staff, or null if allowed.
// RLS still protects the table; this gives a clear message instead of a silent no-op.
export async function staffOnly(): Promise<NextResponse | null> {
  const user = await getApiUser();
  if (!user) return unauthorized();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.error("staff check failed:", error);
    return NextResponse.json({ error: "Could not check your permissions." }, { status: 500 });
  }
  if (data?.role !== "staff") {
    return NextResponse.json({ error: "Only staff can change products." }, { status: 403 });
  }
  return null;
}

// Same idea as the orders API: 42501 becomes 403, a failed table rule becomes 400,
// and anything else is logged and hidden behind a generic message.
export function productErrorResponse(error: { code?: string; message: string }, action: string) {
  if (error.code === "42501") {
    return NextResponse.json(
      { error: "You do not have permission to change products." },
      { status: 403 },
    );
  }
  if (error.code === "23514") {
    return NextResponse.json(
      { error: "The database rejected one of the values. Check the price, stock, category and style." },
      { status: 400 },
    );
  }
  console.error(`Product ${action} failed:`, error);
  return NextResponse.json(
    { error: `Could not ${action} the product. Please try again.` },
    { status: 500 },
  );
}