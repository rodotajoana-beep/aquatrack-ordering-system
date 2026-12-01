"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Notice from "@/components/Notice";

export type Driver = { id: string; full_name: string };

export default function AssignDeliveryForm({
  orderId,
  drivers,
  currentId,
}: {
  orderId: string;
  drivers: Driver[];
  currentId: string | null;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState(currentId ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (drivers.length === 0) {
    return (
      <Notice variant="info">
        There are no delivery personnel yet. An account needs the delivery role first.
      </Notice>
    );
  }

  async function assign() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deliveryPersonId: selected }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "Could not assign the delivery person. Please try again.");
      } else {
        router.refresh();
      }
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    }
    setBusy(false);
  }

  return (
    <div className="space-y-3">
      {error && <Notice variant="error">{error}</Notice>}
      <label className="block text-sm text-muted">
        {currentId ? "Change delivery person" : "Assign a delivery person"}
        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink focus:border-ocean focus:outline-none"
        >
          <option value="">Choose a delivery person</option>
          {drivers.map((d) => (
            <option key={d.id} value={d.id}>
              {d.full_name}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        onClick={assign}
        disabled={busy || selected === "" || selected === currentId}
        className="rounded-lg bg-ocean px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
      >
        {busy ? "Saving..." : currentId ? "Change" : "Assign"}
      </button>
    </div>
  );
}