"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Notice from "@/components/Notice";

export default function CancelOrderButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function cancel() {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "Could not cancel the order. Please try again.");
        setSubmitting(false);
        return;
      }
      // Reloads the page's data: the order now shows as cancelled.
      router.refresh();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setSubmitting(false);
    }
  }

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
      >
        Cancel order
      </button>
    );
  }

  return (
    <div className="space-y-3">
      {error && <Notice variant="error">{error}</Notice>}
      <p className="text-sm text-ink">Cancel this order? This cannot be undone.</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={cancel}
          disabled={submitting}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
        >
          {submitting ? "Cancelling..." : "Yes, cancel order"}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          disabled={submitting}
          className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink hover:bg-mist disabled:opacity-50"
        >
          Keep order
        </button>
      </div>
    </div>
  );
}