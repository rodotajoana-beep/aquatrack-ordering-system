export const MAX_MESSAGE = 300;
export const MAX_PER_MINUTE = 10;

// Staff see this answer in the logs as "no answer found". Keep it in one place.
export const FALLBACK_ANSWER =
  "Sorry, I don't have an answer for that yet. Please ask the station staff directly.";

// A message must resemble one FAQ question at least this much (0 to 1)...
const MIN_SCORE = 0.5;
// ...and be clearly better than the second best, otherwise the bot does not guess.
const MARGIN = 0.15;

const STOPWORDS = new Set([
  "a", "an", "the", "i", "my", "me", "we", "you", "your", "is", "are", "am", "do", "does",
  "did", "can", "could", "would", "will", "to", "of", "in", "on", "at", "for", "and", "or",
  "how", "what", "when", "where", "why", "which", "who", "it", "this", "that", "be", "have",
  "has", "with", "from", "if", "so", "please", "there", "any", "about", "tell",
]);

export function tokenize(text: string): string[] {
  const words = text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/);
  const out = new Set<string>();
  for (const w of words) {
    if (w.length < 2 || STOPWORDS.has(w)) continue;
    // Light plural handling: "orders" and "order" match.
    out.add(w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);
  }
  return [...out];
}

export type FaqForMatch = { question: string; answer: string };

// Returns the answer of the FAQ entry whose question best matches the message,
// or null when nothing matches clearly.
export function findAnswer(message: string, entries: FaqForMatch[]): string | null {
  const msg = tokenize(message);
  if (msg.length === 0) return null;

  const scored = entries
    .map((e) => {
      const q = tokenize(e.question);
      const shared = q.filter((t) => msg.includes(t)).length;
      const score = q.length === 0 ? 0 : shared / Math.sqrt(q.length * msg.length);
      return { answer: e.answer, score };
    })
    .sort((a, b) => b.score - a.score);

  const best = scored[0];
  if (!best || best.score < MIN_SCORE) return null;
  const second = scored[1];
  if (second && best.score - second.score < MARGIN) return null;
  return best.answer;
}

type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

export function parseChatMessage(body: unknown): Parsed<string> {
  const message = `Message must be 1 to ${MAX_MESSAGE} characters.`;
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }
  const text = (body as Record<string, unknown>).message;
  if (typeof text !== "string") return { ok: false, error: message };
  const trimmed = text.trim();
  if (trimmed.length < 1 || trimmed.length > MAX_MESSAGE) return { ok: false, error: message };
  return { ok: true, value: trimmed };
}