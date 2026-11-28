import { requireRole } from "@/lib/auth";

export default async function DeliveryPage() {
  const profile = await requireRole(["delivery"]);
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="animate-rise text-2xl font-bold sm:text-3xl">Welcome, {profile.full_name}</h1>
      <p className="mt-1 text-muted">Your assigned deliveries will appear here.</p>
    </div>
  );
}