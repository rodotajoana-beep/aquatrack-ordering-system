import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import PageHeader from "@/components/PageHeader";
import Notice from "@/components/Notice";
import StatusBadge from "@/components/StatusBadge";
import OrderProgress from "@/components/OrderProgress";
import CancelOrderButton from "@/components/CancelOrderButton";
import { nextActions, STATUS_LABEL, type OrderStatus, type OrderType } from "@/lib/orders";
import {
  formatDate,
  formatDateTime,
  ORDER_TYPE_LABEL,
  shortOrderId,
} from "@/lib/order-display";
import { peso } from "@/lib/format";

type OrderRow = {
  id: string;
  order_type: OrderType;
  status: OrderStatus;
  total_amount: number;
  delivery_fee: number;
  rejection_reason: string | null;
  created_at: string;
};
type ItemRow = { id: string; product_name: string | null; quantity: number; unit_price: number };
type DeliveryRow = {
  address: string;
  contact_phone: string;
  requested_date: string;
  time_slot: string;
};
type HistoryRow = { id: number; to_status: OrderStatus; reason: string | null; changed_at: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BACK = { href: "/customer/orders", label: "Back to my orders" };
const CARD = "rounded-2xl border border-line bg-white p-4";

export default async function CustomerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await requireRole(["customer"]);
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const supabase = await createClient();
  const { data: orderData, error: orderError } = await supabase
    .from("orders")
    .select("id, order_type, status, total_amount, delivery_fee, rejection_reason, created_at")
    .eq("id", id)
    .eq("customer_id", profile.id)
    .maybeSingle();

  if (orderError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <PageHeader title="Order details" back={BACK} />
        <Notice variant="error">Could not load this order. Please refresh the page.</Notice>
      </div>
    );
  }
  if (!orderData) notFound();
  const order = orderData as OrderRow;

  const [itemsRes, deliveryRes, historyRes] = await Promise.all([
    supabase
      .from("order_items")
      .select("id, product_name, quantity, unit_price")
      .eq("order_id", id)
      .order("product_name"),
    supabase
      .from("deliveries")
      .select("address, contact_phone, requested_date, time_slot")
      .eq("order_id", id)
      .maybeSingle(),
    supabase
      .from("order_status_history")
      .select("id, to_status, reason, changed_at")
      .eq("order_id", id)
      .order("changed_at", { ascending: true }),
  ]);

  const loadFailed = Boolean(itemsRes.error || deliveryRes.error || historyRes.error);
  const items = (itemsRes.data ?? []) as ItemRow[];
  const delivery = (deliveryRes.data ?? null) as DeliveryRow | null;
  const history = (historyRes.data ?? []) as HistoryRow[];

  const subtotal = items.reduce((sum, it) => sum + Number(it.unit_price) * it.quantity, 0);
  const isDelivery = order.order_type === "delivery";

  // Only decides whether to show the button. The database decides if the cancel is allowed.
  const canCancel = nextActions(order.status, order.order_type, "customer").some(
    (t) => t.to === "cancelled",
  );

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-10 sm:px-6">
      <PageHeader
        title={`Order ${shortOrderId(order.id)}`}
        description={`${ORDER_TYPE_LABEL[order.order_type]} · placed ${formatDateTime(order.created_at)}`}
        back={BACK}
        action={<StatusBadge status={order.status} />}
      />

      {loadFailed && (
        <Notice variant="error">Some details could not be loaded. Please refresh the page.</Notice>
      )}

      {order.status === "rejected" && (
        <Notice variant="error">
          This order was rejected by the station.
          {order.rejection_reason ? ` Reason: ${order.rejection_reason}` : ""}
        </Notice>
      )}
      {order.status === "cancelled" && <Notice variant="info">This order was cancelled.</Notice>}

      {order.status !== "rejected" && order.status !== "cancelled" && (
        <section className={CARD}>
          <h2 className="mb-4 font-semibold text-ink">Progress</h2>
          <OrderProgress orderType={order.order_type} status={order.status} />
        </section>
      )}

      
      {canCancel && (
        <section className={CARD}>
          <h2 className="font-semibold text-ink">Need to cancel?</h2>
          <p className="mt-1 text-sm text-muted">
            You can cancel while the order is still pending. Once the station confirms it, it can no
            longer be cancelled here.
          </p>
          <div className="mt-3">
            <CancelOrderButton orderId={order.id} />
          </div>
        </section>
      )}

      <section className={CARD}>
        <h2 className="font-semibold text-ink">Items</h2>
        <ul className="mt-3 divide-y divide-line">
          {items.map((it) => (
            <li key={it.id} className="flex justify-between gap-3 py-2 text-sm">
              <span className="text-ink">
                {it.product_name ?? "Product"} × {it.quantity}
              </span>
              <span className="text-ink">{peso(Number(it.unit_price) * it.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-2 space-y-1 border-t border-line pt-3 text-sm">
          <div className="flex justify-between text-muted">
            <span>Subtotal</span>
            <span>{peso(subtotal)}</span>
          </div>
          <div className="flex justify-between text-muted">
            <span>Delivery fee</span>
            <span>{isDelivery ? peso(Number(order.delivery_fee)) : "Free (pickup)"}</span>
          </div>
          <div className="flex justify-between font-semibold text-ink">
            <span>Total</span>
            <span>{peso(Number(order.total_amount))}</span>
          </div>
        </div>
      </section>

      {isDelivery && delivery && (
        <section className={CARD}>
          <h2 className="font-semibold text-ink">Delivery details</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div>
              <dt className="text-muted">Address</dt>
              <dd className="text-ink">{delivery.address}</dd>
            </div>
            <div>
              <dt className="text-muted">Phone</dt>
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
      )}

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