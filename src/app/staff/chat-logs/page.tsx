import Link from "next/link";
import { MessagesSquare } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import Notice from "@/components/Notice";
import ChatFlagButton from "@/components/ChatFlagButton";
import { FALLBACK_ANSWER } from "@/lib/chat";
import type { ChatLog } from "@/lib/chat-logs";
import { formatDateTime } from "@/lib/order-display";

type View = "all" | "unanswered" | "flagged";

const VIEWS: { key: View; label: string }[] = [
  { key: "all", label: "All" },
  { key: "unanswered", label: "Unanswered" },
  { key: "flagged", label: "Flagged" },
];

const EMPTY: Record<View, { title: string; description: string }> = {
  all: {
    title: "No chat logs yet",
    description: "Questions customers ask the chatbot will appear here.",
  },
  unanswered: {
    title: "No unanswered questions",
    description: "Questions the chatbot could not answer will appear here.",
  },
  flagged: {
    title: "No flagged answers",
    description: "Answers you flag for review will appear here.",
  },
};

const LIMIT = 100;

export default async function StaffChatLogsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  await requireRole(["staff"]);
  const { view: viewParam } = await searchParams;
  const current = VIEWS.find((v) => v.key === viewParam) ?? VIEWS[0];

  const supabase = await createClient();
  const select = supabase.from("chat_logs").select("id, question, answer, flagged, created_at");

  // Staff can read every log (RLS allows it). Customers only ever see their own.
  const filtered =
    current.key === "unanswered"
      ? select.eq("answer", FALLBACK_ANSWER)
      : current.key === "flagged"
        ? select.eq("flagged", true)
        : select;
  const { data, error } = await filtered
    .order("created_at", { ascending: false })
    .limit(LIMIT);

  const logs = (data ?? []) as ChatLog[];

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-4 py-10 sm:px-6">
      <PageHeader
        title="Chat logs"
        description="Review chatbot conversations and flag bad answers. Add FAQ entries for unanswered questions."
        action={
          <Link
            href="/staff/faq"
            className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink hover:bg-mist"
          >
            Manage FAQ
          </Link>
        }
      />

      <div className="flex flex-wrap gap-2">
        {VIEWS.map((v) => (
          <Link
            key={v.key}
            href={`/staff/chat-logs?view=${v.key}`}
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
        <Notice variant="error">Could not load the chat logs. Please refresh the page.</Notice>
      )}

      {!error && logs.length === LIMIT && (
        <Notice variant="info">Showing the latest {LIMIT} conversations.</Notice>
      )}

      {!error && logs.length === 0 && (
        <EmptyState
          icon={MessagesSquare}
          title={EMPTY[current.key].title}
          description={EMPTY[current.key].description}
        />
      )}

      <ul className="space-y-3">
        {logs.map((l) => (
          <li key={l.id} className="rounded-2xl border border-line bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <p className="text-xs text-muted">{formatDateTime(l.created_at)}</p>
              <div className="flex flex-wrap gap-2">
                {l.answer === FALLBACK_ANSWER && (
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                    No answer found
                  </span>
                )}
                {l.flagged && (
                  <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                    Flagged
                  </span>
                )}
              </div>
            </div>
            <p className="mt-3 text-xs text-muted">Customer asked</p>
            <p className="break-words font-semibold text-ink">{l.question}</p>
            <p className="mt-3 text-xs text-muted">Chatbot answered</p>
            <p className="whitespace-pre-line break-words text-sm text-ink">{l.answer}</p>
            <div className="mt-3 border-t border-line pt-3">
              <ChatFlagButton key={String(l.flagged)} logId={l.id} flagged={l.flagged} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}