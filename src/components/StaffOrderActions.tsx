"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Notice from "@/components/Notice";
import { isFinal, nextActions, type OrderStatus, type OrderType } from "@/lib/orders";

const BUTTON_LABEL: Partial<Record<OrderStatus, string>> = {
  confirmed: "Confirm order",
  preparing: "Start preparing",
  ready_for_pickup: "Mark ready for pickup",
  completed: "Mark as completed",
  rejected: "Reject order",
};

export default function StaffOrderActions({
  orderId,
  status,
  orderType,
}: {
  orderId: string;
  status: OrderStatus;
  orderType: OrderType;
}) {
  const router = useRouter();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Only decides which buttons to show. The database decides what is allowed.
  const actions = nextActions(status, orderType, "staff");
  const rejectAction = actions.find((a) => a.to === "rejected");
  const mainActions = actions.filter((a) => a.to !== "rejected");

  async function send(to: OrderStatus, why?: string) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: to, reason: why }),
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
          : "No action for staff at this step. The delivery person handles the next step."}
      </p>
    );
  }

  if (rejecting && rejectAction) {
    return (
      <div className="space-y-3">
        {error && <Notice variant="error">{error}</Notice>}
        <label className="block text-sm text-ink">
          Reason for rejecting (the customer will see it)
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={500}
            rows={3}
            className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink focus:border-ocean focus:outline-none"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy || reason.trim() === ""}
            onClick={() => send("rejected", reason.trim())}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            {busy ? "Rejecting..." : "Confirm rejection"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setRejecting(false)}
            className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink hover:bg-mist disabled:opacity-50"
          >
            Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error && <Notice variant="error">{error}</Notice>}
      <div className="flex flex-wrap gap-2">
        {mainActions.map((a) => (
          <button
            key={a.to}
            type="button"
            disabled={busy}
            onClick={() => send(a.to)}
            className="rounded-lg bg-ocean px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {busy ? "Updating..." : (BUTTON_LABEL[a.to] ?? a.to)}
          </button>
        ))}
        {rejectAction && (
          <button
            type="button"
            disabled={busy}
            onClick={() => setRejecting(true)}
            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
          >
            {BUTTON_LABEL.rejected}
          </button>
        )}
      </div>
    </div>
  );
}