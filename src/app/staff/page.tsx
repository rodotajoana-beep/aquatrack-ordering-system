import { ReceiptText } from "lucide-react";
import { requireRole } from "@/lib/auth";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";

export default async function StaffPage() {
  const profile = await requireRole(["staff"]);
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <PageHeader
        title="Incoming orders"
        description={`Welcome, ${profile.full_name}. New orders will appear here.`}
      />
      <EmptyState
        icon={ReceiptText}
        title="Coming in the next step"
        description="This page will list incoming orders with their status, type, and total, and link to each order's details."
      />
    </div>
  );
}