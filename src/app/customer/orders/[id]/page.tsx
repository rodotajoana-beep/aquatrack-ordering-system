import { ClipboardList } from "lucide-react";
import { requireRole } from "@/lib/auth";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";

export default async function CustomerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole(["customer"]);
  const { id } = await params;
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <PageHeader
        title="Order details"
        description={`Order ${id}`}
        back={{ href: "/customer/orders", label: "Back to my orders" }}
      />
      <EmptyState
        icon={ClipboardList}
        title="Coming in the next step"
        description="This page will show the order's items, total, status timeline, and a cancel button while it is still pending."
      />
    </div>
  );
}