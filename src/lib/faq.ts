export type FaqEntry = {
  id: string;
  category: string;
  question: string;
  answer: string;
  is_active: boolean;
  updated_by: string | null;
  updated_at: string;
};

// The database accepts any category text, so the app offers a fixed list to avoid typos.
export const FAQ_CATEGORIES = [
  "Ordering",
  "Delivery",
  "Pickup",
  "Products",
  "Account",
  "Other",
] as const;

export const MAX_QUESTION = 200;
export const MAX_ANSWER = 1000;

type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

function fail(error: string): { ok: false; error: string } {
  return { ok: false, error };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function parseCategory(v: unknown): Parsed<string> {
  if (typeof v !== "string" || !(FAQ_CATEGORIES as readonly string[]).includes(v)) {
    return fail("Choose a valid category.");
  }
  return { ok: true, value: v };
}

function parseText(v: unknown, label: string, max: number): Parsed<string> {
  const message = `${label} must be 1 to ${max} characters.`;
  if (typeof v !== "string") return fail(message);
  const text = v.trim();
  if (text.length < 1 || text.length > max) return fail(message);
  return { ok: true, value: text };
}

function parseActive(v: unknown): Parsed<boolean> {
  if (typeof v !== "boolean") return fail("Active must be true or false.");
  return { ok: true, value: v };
}

// What the database gets when an entry is added. Names match the table columns.
export type NewFaq = {
  category: string;
  question: string;
  answer: string;
  is_active: boolean;
};

export function parseNewFaq(body: unknown): Parsed<NewFaq> {
  if (!isRecord(body)) return fail("Request body must be a JSON object.");

  const category = parseCategory(body.category);
  if (!category.ok) return category;
  const question = parseText(body.question, "Question", MAX_QUESTION);
  if (!question.ok) return question;
  const answer = parseText(body.answer, "Answer", MAX_ANSWER);
  if (!answer.ok) return answer;

  let isActive = true;
  if (body.isActive !== undefined) {
    const r = parseActive(body.isActive);
    if (!r.ok) return r;
    isActive = r.value;
  }

  return {
    ok: true,
    value: {
      category: category.value,
      question: question.value,
      answer: answer.value,
      is_active: isActive,
    },
  };
}

// What the database gets when an entry is edited.
export type FaqChanges = {
  category?: string;
  question?: string;
  answer?: string;
  is_active?: boolean;
};

const EDITABLE = ["category", "question", "answer", "isActive"];

export function parseFaqUpdate(body: unknown): Parsed<FaqChanges> {
  if (!isRecord(body)) return fail("Request body must be a JSON object.");

  for (const key of Object.keys(body)) {
    if (!EDITABLE.includes(key)) return fail(`"${key}" cannot be changed.`);
  }

  const changes: FaqChanges = {};

  if (body.category !== undefined) {
    const r = parseCategory(body.category);
    if (!r.ok) return r;
    changes.category = r.value;
  }
  if (body.question !== undefined) {
    const r = parseText(body.question, "Question", MAX_QUESTION);
    if (!r.ok) return r;
    changes.question = r.value;
  }
  if (body.answer !== undefined) {
    const r = parseText(body.answer, "Answer", MAX_ANSWER);
    if (!r.ok) return r;
    changes.answer = r.value;
  }
  if (body.isActive !== undefined) {
    const r = parseActive(body.isActive);
    if (!r.ok) return r;
    changes.is_active = r.value;
  }

  if (Object.keys(changes).length === 0) return fail("Nothing to update.");
  return { ok: true, value: changes };
}