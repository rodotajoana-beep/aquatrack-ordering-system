import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import Notice from "@/components/Notice";
import StatusBadge from "@/components/StatusBadge";
import type { OrderStatus, OrderType } from "@/lib/orders";
import { formatDateTime, ORDER_TYPE_LABEL, shortOrderId } from "@/lib/order-display";
import { peso } from "@/lib/format";

type OrderRow = {
  id: string;
  order_type: OrderType;
  status: OrderStatus;
  total_amount: number;
  created_at: string;
};

export default async function CustomerOrdersPage() {
  const profile = await requireRole(["customer"]);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("id, order_type, status, total_amount, created_at")
    .eq("customer_id", profile.id)
    .order("created_at", { ascending: false });

  const orders = (data ?? []) as OrderRow[];

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <PageHeader title="My orders" description="Track your orders and see their status." />

      {error && <Notice variant="error">Could not load your orders. Please refresh the page.</Notice>}

      {!error && orders.length === 0 && (
        <EmptyState
          icon={ClipboardList}
          title="No orders yet"
          description="When you place an order, it will show up here."
          action={
            <Link
              href="/customer"
              className="rounded-lg bg-ocean px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              Browse products
            </Link>
          }
        />
      )}

      {orders.length > 0 && (
        <ul className="space-y-3">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                href={`/customer/orders/${o.id}`}
                className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 hover:border-ocean"
              >
                <div>
                  <p className="font-semibold text-ink">{shortOrderId(o.id)}</p>
                  <p className="text-sm text-muted">
                    {ORDER_TYPE_LABEL[o.order_type]} · {formatDateTime(o.created_at)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge status={o.status} />
                  <span className="text-sm font-semibold text-ink">{peso(Number(o.total_amount))}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}