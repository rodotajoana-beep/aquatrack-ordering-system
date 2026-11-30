import { TrendingUp } from "lucide-react";
import { requireRole } from "@/lib/auth";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";

export default async function StaffSalesPage() {
  await requireRole(["staff"]);
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <PageHeader title="Sales summary" description="Daily orders and sales from delivered and completed orders." />
      <EmptyState
        icon={TrendingUp}
        title="Coming in the next step"
        description="This page will read the sales summary view and show orders and sales per day."
      />
    </div>
  );
}