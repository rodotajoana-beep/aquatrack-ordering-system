"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Notice from "@/components/Notice";

export default function ChatFlagButton({
  logId,
  flagged,
}: {
  logId: string;
  flagged: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/chat/logs/${logId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ flagged: !flagged }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "Could not update the chat log. Please try again.");
        setBusy(false);
        return;
      }
      // The page passes a key based on the flag, so this component restarts.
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
        onClick={toggle}
        className={
          flagged
            ? "rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink hover:bg-mist disabled:opacity-50"
            : "rounded-lg border border-amber-200 px-4 py-2 text-sm font-semibold text-amber-700 hover:bg-amber-50 disabled:opacity-50"
        }
      >
        {busy ? "Updating..." : flagged ? "Remove flag" : "Flag answer"}
      </button>
    </div>
  );
}