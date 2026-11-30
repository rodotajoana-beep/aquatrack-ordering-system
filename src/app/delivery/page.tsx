import { Truck } from "lucide-react";
import { requireRole } from "@/lib/auth";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";

export default async function DeliveryPage() {
  const profile = await requireRole(["delivery"]);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <PageHeader
        title="My deliveries"
        description={`Welcome, ${profile.full_name}. Your assigned deliveries will appear here.`}
      />
      <EmptyState
        icon={Truck}
        title="Coming in the next step"
        description="This page will list the orders assigned to you, with the address and status of each, and link to each delivery's details."
      />
    </div>
  );
}