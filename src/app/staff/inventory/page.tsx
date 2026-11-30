import { Package } from "lucide-react";
import { requireRole } from "@/lib/auth";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";

export default async function StaffInventoryPage() {
  await requireRole(["staff"]);
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <PageHeader title="Inventory" description="Manage products, prices, and stock." />
      <EmptyState
        icon={Package}
        title="Coming in the next step"
        description="This page will list products with editable price and stock, and let staff add, edit, and deactivate products."
      />
    </div>
  );
}