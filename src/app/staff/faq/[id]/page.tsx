import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import PageHeader from "@/components/PageHeader";
import Notice from "@/components/Notice";
import FaqForm from "@/components/FaqForm";
import type { FaqEntry } from "@/lib/faq";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BACK = { href: "/staff/faq", label: "Back to FAQ entries" };

export default async function EditFaqPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole(["staff"]);
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("faq_entries")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <PageHeader title="Edit FAQ entry" back={BACK} />
        <Notice variant="error">Could not load this FAQ entry. Please refresh the page.</Notice>
      </div>
    );
  }
  if (!data) notFound();
  const entry = data as FaqEntry;

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-10 sm:px-6">
      <PageHeader
        title="Edit FAQ entry"
        description="Change the question, the answer, or whether the chatbot may use it."
        back={BACK}
      />
      <FaqForm key={entry.id} entry={entry} />
    </div>
  );
}