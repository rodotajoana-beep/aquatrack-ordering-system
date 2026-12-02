import Link from "next/link";
import { Truck } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import Notice from "@/components/Notice";
import StatusBadge from "@/components/StatusBadge";
import type { OrderStatus } from "@/lib/orders";
import { formatDate, shortOrderId } from "@/lib/order-display";

type View = "active" | "finished";

const VIEWS: { key: View; label: string; statuses: OrderStatus[] }[] = [
  { key: "active", label: "Active", statuses: ["confirmed", "preparing", "out_for_delivery"] },
  { key: "finished", label: "Finished", statuses: ["delivered", "rejected", "cancelled"] },
];

type DeliveryRow = {
  order_id: string;
  address: string;
  requested_date: string;
  time_slot: string;
};
type OrderRow = { id: string; status: OrderStatus; updated_at: string };

export default async function DeliveryPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const profile = await requireRole(["delivery"]);
  const { view: viewParam } = await searchParams;
  const current = VIEWS.find((v) => v.key === viewParam) ?? VIEWS[0];

  const supabase = await createClient();

  // Only the deliveries assigned to this person. RLS also enforces this.
  const deliveriesRes = await supabase
    .from("deliveries")
    .select("order_id, address, requested_date, time_slot")
    .eq("delivery_person_id", profile.id)
    .order("requested_date", { ascending: false })
    .limit(100);

  const deliveries = (deliveriesRes.data ?? []) as DeliveryRow[];
  const orderIds = deliveries.map((d) => d.order_id);

  const ordersRes =
    orderIds.length > 0
      ? await supabase
          .from("orders")
          .select("id, status, updated_at")
          .in("id", orderIds)
          .in("status", current.statuses)
      : null;

  const orders = new Map<string, OrderRow>();
  for (const o of (ordersRes?.data ?? []) as OrderRow[]) orders.set(o.id, o);

  const rows = deliveries
    .filter((d) => orders.has(d.order_id))
    .map((d) => ({ delivery: d, order: orders.get(d.order_id)! }));

  if (current.key === "active") {
    // Soonest delivery first.
    rows.sort((a, b) => a.delivery.requested_date.localeCompare(b.delivery.requested_date));
  } else {
    // Most recently finished first.
    rows.sort((a, b) => b.order.updated_at.localeCompare(a.order.updated_at));
  }

  const loadFailed = Boolean(deliveriesRes.error || ordersRes?.error);

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-10 sm:px-6">
      <PageHeader
        title="My deliveries"
        description={`Welcome, ${profile.full_name}. These are the orders assigned to you.`}
      />

      <div className="flex gap-2">
        {VIEWS.map((v) => (
          <Link
            key={v.key}
            href={`/delivery?view=${v.key}`}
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

      {loadFailed && (
        <Notice variant="error">Could not load your deliveries. Please refresh the page.</Notice>
      )}

      {!loadFailed && rows.length === 0 && (
        <EmptyState
          icon={Truck}
          title={current.key === "active" ? "No active deliveries" : "No finished deliveries yet"}
          description={
            current.key === "active"
              ? "When staff assign an order to you, it will appear here."
              : "Delivered orders will appear here."
          }
        />
      )}

      <ul className="space-y-3">
        {rows.map(({ delivery, order }) => (
          <li key={order.id}>
            <Link
              href={`/delivery/orders/${order.id}`}
              className="block rounded-2xl border border-line bg-white p-4 hover:bg-mist"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold text-ink">Order {shortOrderId(order.id)}</span>
                <StatusBadge status={order.status} />
              </div>
              <p className="mt-2 text-sm text-ink">{delivery.address}</p>
              <p className="mt-1 text-sm text-muted">
                {formatDate(delivery.requested_date)}, {delivery.time_slot}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}