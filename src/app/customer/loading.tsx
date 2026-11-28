export default function Loading() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6" aria-busy="true" aria-live="polite">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-mist" />
      <div className="mt-3 h-4 w-72 animate-pulse rounded bg-mist" />
      <div className="mt-8 h-40 animate-pulse rounded-2xl bg-mist" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}