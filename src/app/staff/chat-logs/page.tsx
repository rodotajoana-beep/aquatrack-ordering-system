import { MessagesSquare } from "lucide-react";
import { requireRole } from "@/lib/auth";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";

export default async function StaffChatLogsPage() {
  await requireRole(["staff"]);
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <PageHeader title="Chat logs" description="Review chatbot conversations and flag bad answers." />
      <EmptyState
        icon={MessagesSquare}
        title="Coming in the next step"
        description="This page will list saved chatbot questions and answers, with a way to flag an answer for review."
      />
    </div>
  );
}