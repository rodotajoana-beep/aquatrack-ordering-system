import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import PageHeader from "@/components/PageHeader";
import Notice from "@/components/Notice";
import StatusBadge from "@/components/StatusBadge";
import OrderProgress from "@/components/OrderProgress";
import StaffOrderActions from "@/components/StaffOrderActions";
import AssignDeliveryForm from "@/components/AssignDeliveryForm";
import { STATUS_LABEL, type OrderStatus, type OrderType } from "@/lib/orders";
import {
  formatDate,
  formatDateTime,
  ORDER_TYPE_LABEL,
  shortOrderId,
} from "@/lib/order-display";
import { peso } from "@/lib/format";

type OrderRow = {
  id: string;
  customer_id: string;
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
  delivery_person_id: string | null;
};
type HistoryRow = {
  id: number;
  to_status: OrderStatus;
  reason: string | null;
  changed_by: string | null;
  changed_at: string;
};
type PersonRow = { id: string; full_name: string; phone: string | null };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BACK = { href: "/staff", label: "Back to incoming orders" };
const CARD = "rounded-2xl border border-line bg-white p-4";

export default async function StaffOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole(["staff"]);
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const supabase = await createClient();
  const { data: orderData, error: orderError } = await supabase
    .from("orders")
    .select(
      "id, customer_id, order_type, status, total_amount, delivery_fee, rejection_reason, created_at",
    )
    .eq("id", id)
    .maybeSingle();

  if (orderError) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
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
      .select("address, contact_phone, requested_date, time_slot, delivery_person_id")
      .eq("order_id", id)
      .maybeSingle(),
    supabase
      .from("order_status_history")
      .select("id, to_status, reason, changed_by, changed_at")
      .eq("order_id", id)
      .order("changed_at", { ascending: true }),
  ]);

  const items = (itemsRes.data ?? []) as ItemRow[];
  const delivery = (deliveryRes.data ?? null) as DeliveryRow | null;
  const history = (historyRes.data ?? []) as HistoryRow[];

  // Names for the customer, the assigned delivery person and whoever changed the status.
  const personIds = new Set<string>([order.customer_id]);
  if (delivery?.delivery_person_id) personIds.add(delivery.delivery_person_id);
  for (const h of history) if (h.changed_by) personIds.add(h.changed_by);
  const peopleRes = await supabase
    .from("profiles")
    .select("id, full_name, phone")
    .in("id", [...personIds]);
  const people = new Map<string, PersonRow>();
  for (const p of (peopleRes.data ?? []) as PersonRow[]) people.set(p.id, p);

  const loadFailed = Boolean(
    itemsRes.error || deliveryRes.error || historyRes.error || peopleRes.error,
  );
  const customer = people.get(order.customer_id);
  const deliveryPerson = delivery?.delivery_person_id
    ? people.get(delivery.delivery_person_id)
    : undefined;

  const subtotal = items.reduce((sum, it) => sum + Number(it.unit_price) * it.quantity, 0);
  const isDelivery = order.order_type === "delivery";

  // Only a hint for showing the form. The database allows assign_delivery
  // in Confirmed or Preparing only.
  const canAssign =
    isDelivery && (order.status === "confirmed" || order.status === "preparing");
  const driversRes = canAssign
    ? await supabase
        .from("profiles")
        .select("id, full_name")
        .eq("role", "delivery")
        .order("full_name")
    : null;
  const drivers = (driversRes?.data ?? []) as { id: string; full_name: string }[];

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-4 py-10 sm:px-6">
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
          This order was rejected.
          {order.rejection_reason ? ` Reason: ${order.rejection_reason}` : ""}
        </Notice>
      )}
      {order.status === "cancelled" && (
        <Notice variant="info">This order was cancelled by the customer.</Notice>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {order.status !== "rejected" && order.status !== "cancelled" && (
            <section className={CARD}>
              <h2 className="mb-4 font-semibold text-ink">Progress</h2>
              <OrderProgress orderType={order.order_type} status={order.status} />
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

          <section className={CARD}>
            <h2 className="font-semibold text-ink">Status history</h2>
            <ol className="mt-3 space-y-3 text-sm">
              {history.map((h) => (
                <li key={h.id}>
                  <p className="font-semibold text-ink">{STATUS_LABEL[h.to_status]}</p>
                  <p className="text-muted">
                    {formatDateTime(h.changed_at)}
                    {h.changed_by && people.get(h.changed_by)
                      ? ` · by ${people.get(h.changed_by)!.full_name}`
                      : ""}
                  </p>
                  {h.reason && <p className="text-muted">Reason: {h.reason}</p>}
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="space-y-4">
          <section className={CARD}>
            <h2 className="mb-3 font-semibold text-ink">Update status</h2>
            <StaffOrderActions
              key={order.status}
              orderId={order.id}
              status={order.status}
              orderType={order.order_type}
            />
          </section>

          <section className={CARD}>
            <h2 className="font-semibold text-ink">Customer</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div>
                <dt className="text-muted">Name</dt>
                <dd className="text-ink">{customer?.full_name ?? "Unknown customer"}</dd>
              </div>
              <div>
                <dt className="text-muted">Phone on account</dt>
                <dd className="text-ink">{customer?.phone ?? "No phone on file"}</dd>
              </div>
            </dl>
          </section>

          {isDelivery && delivery && (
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
                <div>
                  <dt className="text-muted">Delivery person</dt>
                  <dd className="text-ink">{deliveryPerson?.full_name ?? "Not assigned yet"}</dd>
                </div>
              </dl>
              {canAssign && (
                <div className="mt-4 border-t border-line pt-4">
                  {driversRes?.error ? (
                    <Notice variant="error">
                      Could not load the delivery personnel. Please refresh the page.
                    </Notice>
                  ) : (
                    <AssignDeliveryForm
                      key={delivery.delivery_person_id ?? "none"}
                      orderId={order.id}
                      drivers={drivers}
                      currentId={delivery.delivery_person_id}
                    />
                  )}
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}