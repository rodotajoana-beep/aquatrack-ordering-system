"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Notice from "@/components/Notice";
import { isFinal, nextActions, STATUS_LABEL, type OrderStatus } from "@/lib/orders";

export default function DeliveryOrderActions({
  orderId,
  status,
}: {
  orderId: string;
  status: OrderStatus;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Only decides which buttons to show. The database decides what is allowed.
  const actions = nextActions(status, "delivery", "delivery");

  async function send(to: OrderStatus) {
    if (to === "delivered" && !window.confirm("Mark this order as delivered? This cannot be undone.")) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: to }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "Could not update the order. Please try again.");
        setBusy(false);
        return;
      }
      // The page passes key={status}, so this component restarts with the new status.
      router.refresh();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setBusy(false);
    }
  }

  if (actions.length === 0) {
    return (
      <p className="text-sm text-muted">
        {isFinal(status)
          ? "This order is finished. No further action is needed."
          : "Nothing to do yet. Staff must finish preparing the order first."}
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {error && <Notice variant="error">{error}</Notice>}
      <div className="flex flex-wrap gap-2">
        {actions.map((a) => (
          <button
            key={a.to}
            type="button"
            disabled={busy}
            onClick={() => send(a.to)}
            className="rounded-lg bg-ocean px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {busy ? "Updating..." : STATUS_LABEL[a.to]}
          </button>
        ))}
      </div>
    </div>
  );
}