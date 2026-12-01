import { requireRole } from "@/lib/auth";
import PageHeader from "@/components/PageHeader";
import FaqForm from "@/components/FaqForm";

export default async function NewFaqPage() {
  await requireRole(["staff"]);

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-10 sm:px-6">
      <PageHeader
        title="Add FAQ entry"
        description="Write a question and the approved answer. The chatbot may only use active entries."
        back={{ href: "/staff/faq", label: "Back to FAQ entries" }}
      />
      <FaqForm />
    </div>
  );
}