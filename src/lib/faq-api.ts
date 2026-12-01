import { NextResponse } from "next/server";

// 42501 becomes 403. Anything else is logged and hidden behind a generic message.
export function faqErrorResponse(error: { code?: string; message: string }, action: string) {
  if (error.code === "42501") {
    return NextResponse.json(
      { error: "You do not have permission to change FAQ entries." },
      { status: 403 },
    );
  }
  console.error(`FAQ ${action} failed:`, error);
  return NextResponse.json(
    { error: `Could not ${action} the FAQ entry. Please try again.` },
    { status: 500 },
  );
}