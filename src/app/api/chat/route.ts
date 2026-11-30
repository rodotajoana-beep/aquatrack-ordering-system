import { getApiUser, notImplemented, unauthorized } from "@/lib/api";

// POST /api/chat: will answer from staff-approved FAQ entries only.
export async function POST() {
  const user = await getApiUser();
  if (!user) return unauthorized();
  return notImplemented("The chatbot is coming in a later step.");
}