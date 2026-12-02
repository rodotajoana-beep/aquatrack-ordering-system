"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Notice from "@/components/Notice";

export default function ProductActiveButton({
  productId,
  isActive,
}: {
  productId: string;
  isActive: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    if (
      isActive &&
      !window.confirm(
        "Deactivate this product? Customers will no longer see it or be able to order it. Past orders are not affected.",
      )
    ) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !isActive }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "Could not update the product. Please try again.");
        setBusy(false);
        return;
      }
      // The page passes a key based on the active state, so this component restarts.
      router.refresh();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      {error && <Notice variant="error">{error}</Notice>}
      <button
        type="button"
        disabled={busy}
        onClick={toggle}
        className={
          isActive
            ? "rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
            : "rounded-lg bg-ocean px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
        }
      >
        {busy ? "Updating..." : isActive ? "Deactivate product" : "Reactivate product"}
      </button>
    </div>
  );
}