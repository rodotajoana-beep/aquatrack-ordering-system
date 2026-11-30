import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// The logged-in user from the request's session cookie, or null.
export async function getApiUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export function unauthorized() {
  return NextResponse.json({ error: "You must be logged in." }, { status: 401 });
}

export function notImplemented(message: string) {
  return NextResponse.json({ error: message }, { status: 501 });
}