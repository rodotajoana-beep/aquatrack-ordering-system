import { ReceiptText } from "lucide-react";
import { requireRole } from "@/lib/auth";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";

export default async function StaffOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole(["staff"]);
  const { id } = await params;
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <PageHeader
        title="Order details"
        description={`Order ${id}`}
        back={{ href: "/staff", label: "Back to incoming orders" }}
      />
      <EmptyState
        icon={ReceiptText}
        title="Coming in the next step"
        description="This page will show the order's items and delivery details, the status buttons for staff, the reject reason box, and the delivery person assignment."
      />
    </div>
  );
}