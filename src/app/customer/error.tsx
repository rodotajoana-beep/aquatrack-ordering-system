"use client";

import Notice from "@/components/Notice";

export default function CustomerError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Notice variant="error">Something went wrong loading this page. Please try again.</Notice>
      <button
        type="button"
        onClick={reset}
        className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-ocean px-4 font-semibold text-white hover:bg-ocean-dark"
      >
        Try again
      </button>
    </div>
  );
}