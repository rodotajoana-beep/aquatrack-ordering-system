export type ChatLog = {
  id: string;
  question: string;
  answer: string;
  flagged: boolean;
  created_at: string;
};

type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

// The only thing staff can change on a log is the flag.
export function parseFlagUpdate(body: unknown): Parsed<boolean> {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }
  const keys = Object.keys(body);
  if (keys.length !== 1 || keys[0] !== "flagged") {
    return { ok: false, error: 'Only "flagged" can be changed.' };
  }
  const value = (body as Record<string, unknown>).flagged;
  if (typeof value !== "boolean") {
    return { ok: false, error: "Flagged must be true or false." };
  }
  return { ok: true, value };
}