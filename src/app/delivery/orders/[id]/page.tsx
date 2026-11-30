import { Truck } from "lucide-react";
import { requireRole } from "@/lib/auth";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";

export default async function DeliveryOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole(["delivery"]);
  const { id } = await params;
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <PageHeader
        title="Delivery details"
        description={`Order ${id}`}
        back={{ href: "/delivery", label: "Back to my deliveries" }}
      />
      <EmptyState
        icon={Truck}
        title="Coming in the next step"
        description="This page will show the address, contact number, and items, with the Out for Delivery and Delivered buttons for the assigned delivery person."
      />
    </div>
  );
}