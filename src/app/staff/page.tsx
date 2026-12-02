import Link from "next/link";
import { ReceiptText } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import Notice from "@/components/Notice";
import StatusBadge from "@/components/StatusBadge";
import type { OrderStatus, OrderType } from "@/lib/orders";
import {
  DEFAULT_STAFF_VIEW,
  parseStaffView,
  STAFF_VIEWS,
  type StaffView,
} from "@/lib/staff-orders";
import { formatDate, formatDateTime, ORDER_TYPE_LABEL, shortOrderId } from "@/lib/order-display";
import { peso } from "@/lib/format";

type OrderRow = {
  id: string;
  customer_id: string;
  order_type: OrderType;
  status: OrderStatus;
  total_amount: number;
  created_at: string;
};
type DeliveryRow = {
  order_id: string;
  requested_date: string;
  time_slot: string;
  delivery_person_id: string | null;
};
type ProfileRow = { id: string; full_name: string };

// Only a hint for the "no delivery person yet" label. The database decides
// when assign_delivery is allowed (Confirmed or Preparing).
const ASSIGNABLE: OrderStatus[] = ["confirmed", "preparing"];

export default async function StaffPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  const profile = await requireRole(["staff"]);
  const view = parseStaffView((await searchParams).view);
  const { statuses, empty } = STAFF_VIEWS[view];

  const supabase = await createClient();
  let query = supabase
    .from("orders")
    .select("id, customer_id, order_type, status, total_amount, created_at");
  if (statuses) query = query.in("status", statuses);
  // Pending: oldest first, so the longest-waiting order is on top. Others: newest first.
  const { data, error } = await query
    .order("created_at", { ascending: view === "pending" })
    .limit(100);

  const orders = (data ?? []) as OrderRow[];

  const deliveries = new Map<string, DeliveryRow>();
  const names = new Map<string, string>();
  let detailsFailed = false;

  if (orders.length > 0) {
    const customerIds = [...new Set(orders.map((o) => o.customer_id))];
    const [deliveryRes, profileRes] = await Promise.all([
      supabase
        .from("deliveries")
        .select("order_id, requested_date, time_slot, delivery_person_id")
        .in("order_id", orders.map((o) => o.id)),
      supabase.from("profiles").select("id, full_name").in("id", customerIds),
    ]);
    detailsFailed = Boolean(deliveryRes.error || profileRes.error);
    for (const d of (deliveryRes.data ?? []) as DeliveryRow[]) deliveries.set(d.order_id, d);
    for (const p of (profileRes.data ?? []) as ProfileRow[]) names.set(p.id, p.full_name);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <PageHeader
        title="Incoming orders"
        description={`Welcome, ${profile.full_name}. Open an order to see its details.`}
      />

      <nav aria-label="Order filters" className="mb-2 flex flex-wrap gap-2">
        {(Object.keys(STAFF_VIEWS) as StaffView[]).map((key) => (
          <Link
            key={key}
            href={key === DEFAULT_STAFF_VIEW ? "/staff" : `/staff?view=${key}`}
            aria-current={key === view ? "page" : undefined}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
              key === view
                ? "bg-ocean text-white"
                : "border border-line bg-white text-ink hover:border-ocean"
            }`}
          >
            {STAFF_VIEWS[key].label}
          </Link>
        ))}
      </nav>
      <p className="mb-4 text-sm text-muted">
        {view === "pending" ? "Oldest first." : "Newest first."} Showing up to 100 orders.
      </p>

      {error && <Notice variant="error">Could not load orders. Please refresh the page.</Notice>}
      {detailsFailed && (
        <div className="mb-4">
          <Notice variant="error">
            Some customer or delivery details could not be loaded. Please refresh the page.
          </Notice>
        </div>
      )}

      {!error && orders.length === 0 && (
        <EmptyState icon={ReceiptText} title={empty} />
      )}

      {orders.length > 0 && (
        <ul className="space-y-3">
          {orders.map((o) => {
            const d = deliveries.get(o.id);
            const needsPerson =
              o.order_type === "delivery" &&
              ASSIGNABLE.includes(o.status) &&
              d !== undefined &&
              d.delivery_person_id === null;
            return (
              <li key={o.id}>
                <Link
                  href={`/staff/orders/${o.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 hover:border-ocean"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">
                      {shortOrderId(o.id)} · {names.get(o.customer_id) ?? "Unknown customer"}
                    </p>
                    <p className="text-sm text-muted">
                      {ORDER_TYPE_LABEL[o.order_type]} · placed {formatDateTime(o.created_at)}
                    </p>
                    {d && (
                      <p className="text-sm text-muted">
                        Deliver {formatDate(d.requested_date)}, {d.time_slot}
                      </p>
                    )}
                    {needsPerson && (
                      <p className="text-sm font-semibold text-amber-800">
                        No delivery person assigned yet
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <StatusBadge status={o.status} />
                    <span className="text-sm font-semibold text-ink">
                      {peso(Number(o.total_amount))}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}