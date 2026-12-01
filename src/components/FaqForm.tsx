"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Notice from "@/components/Notice";
import { FAQ_CATEGORIES, MAX_ANSWER, MAX_QUESTION, type FaqEntry } from "@/lib/faq";

const INPUT =
  "mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink focus:border-ocean focus:outline-none";
const LIST = "/staff/faq";

export default function FaqForm({ entry }: { entry?: FaqEntry }) {
  const router = useRouter();
  const editing = Boolean(entry);

  const [category, setCategory] = useState<string>(entry?.category ?? "");
  const [question, setQuestion] = useState(entry?.question ?? "");
  const [answer, setAnswer] = useState(entry?.answer ?? "");
  const [isActive, setIsActive] = useState(entry?.is_active ?? true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The fixed list, plus the entry's current category if it is not on the list.
  const categories: string[] = [...FAQ_CATEGORIES];
  if (entry && !categories.includes(entry.category)) categories.push(entry.category);

  // Only the fields that differ from the loaded entry.
  function changedFields(e: FaqEntry): Record<string, unknown> {
    const changes: Record<string, unknown> = {};
    if (category !== e.category) changes.category = category;
    if (question.trim() !== e.question) changes.question = question;
    if (answer.trim() !== e.answer) changes.answer = answer;
    if (isActive !== e.is_active) changes.isActive = isActive;
    return changes;
  }

  async function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setError(null);

    let body: Record<string, unknown>;
    if (entry) {
      body = changedFields(entry);
      if (Object.keys(body).length === 0) {
        setError("You have not changed anything.");
        return;
      }
    } else {
      if (category === "") {
        setError("Choose a category.");
        return;
      }
      body = { category, question, answer, isActive };
    }

    setBusy(true);
    try {
      const res = await fetch(entry ? `/api/faq/${entry.id}` : "/api/faq", {
        method: entry ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "Could not save the FAQ entry. Please try again.");
        setBusy(false);
        return;
      }
      router.push(LIST);
      router.refresh();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-line bg-white p-4">
      {error && <Notice variant="error">{error}</Notice>}

      <label className="block text-sm text-ink">
        Category
        <select value={category} onChange={(e) => setCategory(e.target.value)} className={INPUT}>
          <option value="">Choose a category</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm text-ink">
        Question
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={MAX_QUESTION}
          required
          className={INPUT}
        />
      </label>

      <label className="block text-sm text-ink">
        Answer
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          maxLength={MAX_ANSWER}
          rows={5}
          required
          className={INPUT}
        />
      </label>

      <label className="flex items-start gap-2 text-sm text-ink">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="mt-1"
        />
        <span>
          Active
          <span className="block text-xs text-muted">
            Only active entries can be used by the chatbot. Untick to keep a draft hidden.
          </span>
        </span>
      </label>

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-ocean px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
        >
          {busy ? "Saving..." : editing ? "Save changes" : "Add entry"}
        </button>
        <Link
          href={LIST}
          className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink hover:bg-mist"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}