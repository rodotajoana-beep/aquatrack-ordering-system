"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Notice from "@/components/Notice";

export default function FaqDeleteButton({
  faqId,
  question,
}: {
  faqId: string;
  question: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    if (!window.confirm(`Delete this FAQ entry?\n\n"${question}"\n\nThis cannot be undone.`)) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/faq/${faqId}`, { method: "DELETE" });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "Could not delete the FAQ entry. Please try again.");
        setBusy(false);
        return;
      }
      // The entry is gone, so the list refreshes and this card disappears.
      router.refresh();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setBusy(false);
    }
  }

  return (
    <div className="min-w-0 space-y-2">
      {error && <Notice variant="error">{error}</Notice>}
      <button
        type="button"
        disabled={busy}
        onClick={remove}
        className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
      >
        {busy ? "Deleting..." : "Delete"}
      </button>
    </div>
  );
}