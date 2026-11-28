import { ClipboardList } from "lucide-react";
import { requireRole } from "@/lib/auth";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";

export default async function CustomerOrdersPage() {
  await requireRole(["customer"]);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <PageHeader title="My orders" description="Track your orders and see their status." />
      <EmptyState
        icon={ClipboardList}
        title="Coming in the next step"
        description="This page will list your orders with a status badge for each one."
      />
    </div>
  );
}