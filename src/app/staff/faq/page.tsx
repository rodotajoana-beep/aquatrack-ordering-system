import Link from "next/link";
import { BookOpen } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import Notice from "@/components/Notice";
import FaqDeleteButton from "@/components/FaqDeleteButton";
import type { FaqEntry } from "@/lib/faq";
import { formatDateTime } from "@/lib/order-display";

type View = "active" | "inactive" | "all";

const VIEWS: { key: View; label: string }[] = [
  { key: "active", label: "Active" },
  { key: "inactive", label: "Inactive" },
  { key: "all", label: "All" },
];

export default async function StaffFaqPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  await requireRole(["staff"]);
  const { view: viewParam } = await searchParams;
  const current = VIEWS.find((v) => v.key === viewParam) ?? VIEWS[0];

  const supabase = await createClient();
  const base = supabase
    .from("faq_entries")
    .select("*")
    .order("category")
    .order("question");

  // Staff can read inactive entries too (RLS allows it).
  const { data, error } = await (current.key === "active"
    ? base.eq("is_active", true)
    : current.key === "inactive"
      ? base.eq("is_active", false)
      : base);

  const entries = (data ?? []) as FaqEntry[];

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-4 py-10 sm:px-6">
      <PageHeader
        title="FAQ entries"
        description="Approved answers the chatbot is allowed to use."
        action={
          <Link
            href="/staff/faq/new"
            className="rounded-lg bg-ocean px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Add entry
          </Link>
        }
      />

      <div className="flex flex-wrap gap-2">
        {VIEWS.map((v) => (
          <Link
            key={v.key}
            href={`/staff/faq?view=${v.key}`}
            className={
              v.key === current.key
                ? "rounded-lg bg-ocean px-4 py-2 text-sm font-semibold text-white"
                : "rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink hover:bg-mist"
            }
          >
            {v.label}
          </Link>
        ))}
      </div>

      {error && (
        <Notice variant="error">Could not load the FAQ entries. Please refresh the page.</Notice>
      )}

      {!error && entries.length === 0 && (
        <EmptyState
          icon={BookOpen}
          title={current.key === "inactive" ? "No inactive FAQ entries" : "No FAQ entries yet"}
          description={
            current.key === "inactive"
              ? "Entries you hide will appear here."
              : "Add the first approved answer. The chatbot will only use entries added here."
          }
        />
      )}

      <ul className="space-y-3">
        {entries.map((e) => (
          <li key={e.id} className="rounded-2xl border border-line bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  {e.category}
                </p>
                <p className="mt-1 font-semibold text-ink">{e.question}</p>
              </div>
              <span
                className={
                  e.is_active
                    ? "rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700"
                    : "rounded-full bg-mist px-3 py-1 text-xs font-semibold text-muted"
                }
              >
                {e.is_active ? "Active" : "Inactive"}
              </span>
            </div>
            <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm text-ink">{e.answer}</p>
            <p className="mt-2 text-xs text-muted">Last updated {formatDateTime(e.updated_at)}</p>
            <div className="mt-3 flex flex-wrap items-start gap-2 border-t border-line pt-3">
              <Link
                href={`/staff/faq/${e.id}`}
                className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink hover:bg-mist"
              >
                Edit
              </Link>
              <FaqDeleteButton faqId={e.id} question={e.question} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}