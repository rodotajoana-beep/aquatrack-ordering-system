import { NextResponse } from "next/server";
import { getApiUser, unauthorized } from "@/lib/api";
import { createClient } from "@/lib/supabase/server";

type ApiUser = NonNullable<Awaited<ReturnType<typeof getApiUser>>>;
type StaffCheck =
  | { user: ApiUser; denied: null }
  | { user: null; denied: NextResponse };

// Checks that the caller is logged-in staff and returns the user, or an error response.
// RLS still protects the tables; this gives a clear message instead of a silent no-op.
export async function requireStaff(): Promise<StaffCheck> {
  const user = await getApiUser();
  if (!user) return { user: null, denied: unauthorized() };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.error("staff check failed:", error);
    return {
      user: null,
      denied: NextResponse.json({ error: "Could not check your permissions." }, { status: 500 }),
    };
  }
  if (data?.role !== "staff") {
    return {
      user: null,
      denied: NextResponse.json({ error: "Only staff can make this change." }, { status: 403 }),
    };
  }
  return { user, denied: null };
}

// Returns an error response if the caller is not logged-in staff, or null if allowed.
export async function staffOnly(): Promise<NextResponse | null> {
  const { denied } = await requireStaff();
  return denied;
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