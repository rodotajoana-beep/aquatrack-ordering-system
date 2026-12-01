import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import PageHeader from "@/components/PageHeader";
import Notice from "@/components/Notice";
import StatusBadge from "@/components/StatusBadge";
import OrderProgress from "@/components/OrderProgress";
import DeliveryOrderActions from "@/components/DeliveryOrderActions";
import { STATUS_LABEL, type OrderStatus, type OrderType } from "@/lib/orders";
import { formatDate, formatDateTime, shortOrderId } from "@/lib/order-display";
import { peso } from "@/lib/format";

type OrderRow = {
  id: string;
  order_type: OrderType;
  status: OrderStatus;
  total_amount: number;
  created_at: string;
};
type ItemRow = { id: string; product_name: string | null; quantity: number };
type DeliveryRow = {
  address: string;
  contact_phone: string;
  requested_date: string;
  time_slot: string;
  delivery_person_id: string | null;
};
type HistoryRow = {
  id: number;
  to_status: OrderStatus;
  reason: string | null;
  changed_at: string;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BACK = { href: "/delivery", label: "Back to my deliveries" };
const CARD = "rounded-2xl border border-line bg-white p-4";

export default async function DeliveryOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await requireRole(["delivery"]);
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const supabase = await createClient();

  // RLS returns no row if this order is not assigned to the logged-in person.
  const [orderRes, deliveryRes] = await Promise.all([
    supabase
      .from("orders")
      .select("id, order_type, status, total_amount, created_at")
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("deliveries")
      .select("address, contact_phone, requested_date, time_slot, delivery_person_id")
      .eq("order_id", id)
      .maybeSingle(),
  ]);

  if (orderRes.error || deliveryRes.error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <PageHeader title="Delivery details" back={BACK} />
        <Notice variant="error">Could not load this delivery. Please refresh the page.</Notice>
      </div>
    );
  }

  const order = orderRes.data as OrderRow | null;
  const delivery = deliveryRes.data as DeliveryRow | null;

  // Second check on top of RLS: the order must be a delivery assigned to this person.
  if (
    !order ||
    !delivery ||
    order.order_type !== "delivery" ||
    delivery.delivery_person_id !== profile.id
  ) {
    notFound();
  }

  const [itemsRes, historyRes] = await Promise.all([
    supabase
      .from("order_items")
      .select("id, product_name, quantity")
      .eq("order_id", id)
      .order("product_name"),
    supabase
      .from("order_status_history")
      .select("id, to_status, reason, changed_at")
      .eq("order_id", id)
      .order("changed_at", { ascending: true }),
  ]);

  const items = (itemsRes.data ?? []) as ItemRow[];
  const history = (historyRes.data ?? []) as HistoryRow[];
  const loadFailed = Boolean(itemsRes.error || historyRes.error);

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-10 sm:px-6">
      <PageHeader
        title={`Order ${shortOrderId(order.id)}`}
        description={`Delivery · placed ${formatDateTime(order.created_at)}`}
        back={BACK}
        action={<StatusBadge status={order.status} />}
      />

      {loadFailed && (
        <Notice variant="error">Some details could not be loaded. Please refresh the page.</Notice>
      )}
      {order.status === "rejected" && (
        <Notice variant="error">This order was rejected. Do not deliver it.</Notice>
      )}
      {order.status === "cancelled" && (
        <Notice variant="info">This order was cancelled by the customer. Do not deliver it.</Notice>
      )}

      <section className={CARD}>
        <h2 className="mb-3 font-semibold text-ink">Update status</h2>
        <DeliveryOrderActions key={order.status} orderId={order.id} status={order.status} />
      </section>

      <section className={CARD}>
        <h2 className="font-semibold text-ink">Delivery</h2>
        <dl className="mt-3 space-y-2 text-sm">
          <div>
            <dt className="text-muted">Address</dt>
            <dd className="text-ink">{delivery.address}</dd>
          </div>
          <div>
            <dt className="text-muted">Contact phone</dt>
            <dd className="text-ink">{delivery.contact_phone}</dd>
          </div>
          <div>
            <dt className="text-muted">Requested date and time</dt>
            <dd className="text-ink">
              {formatDate(delivery.requested_date)}, {delivery.time_slot}
            </dd>
          </div>
        </dl>
      </section>

      {order.status !== "rejected" && order.status !== "cancelled" && (
        <section className={CARD}>
          <h2 className="mb-4 font-semibold text-ink">Progress</h2>
          <OrderProgress orderType={order.order_type} status={order.status} />
        </section>
      )}

      <section className={CARD}>
        <h2 className="font-semibold text-ink">Items to bring</h2>
        <ul className="mt-3 divide-y divide-line">
          {items.map((it) => (
            <li key={it.id} className="flex justify-between gap-3 py-2 text-sm">
              <span className="text-ink">{it.product_name ?? "Product"}</span>
              <span className="text-ink">× {it.quantity}</span>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex justify-between border-t border-line pt-3 text-sm font-semibold text-ink">
          <span>Order total</span>
          <span>{peso(Number(order.total_amount))}</span>
        </div>
      </section>

      <section className={CARD}>
        <h2 className="font-semibold text-ink">Status history</h2>
        <ol className="mt-3 space-y-3 text-sm">
          {history.map((h) => (
            <li key={h.id}>
              <p className="font-semibold text-ink">{STATUS_LABEL[h.to_status]}</p>
              <p className="text-muted">{formatDateTime(h.changed_at)}</p>
              {h.reason && <p className="text-muted">Reason: {h.reason}</p>}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}