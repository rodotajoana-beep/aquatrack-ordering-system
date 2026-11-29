import { BookOpen } from "lucide-react";
import { requireRole } from "@/lib/auth";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";

export default async function StaffFaqPage() {
  await requireRole(["staff"]);
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <PageHeader title="FAQ entries" description="Approved answers the chatbot is allowed to use." />
      <EmptyState
        icon={BookOpen}
        title="Coming in the next step"
        description="This page will let staff create, read, update, and delete FAQ entries. This is where the Delete part of CRUD is shown."
      />
    </div>
  );
}