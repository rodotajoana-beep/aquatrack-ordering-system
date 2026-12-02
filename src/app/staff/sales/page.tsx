import Link from "next/link";
import { AlertTriangle, TrendingUp } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { peso } from "@/lib/format";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";

const VIEWS = [
  { key: "7d", label: "Last 7 days", days: 7 },
  { key: "30d", label: "Last 30 days", days: 30 },
  { key: "all", label: "All time", days: null },
] as const;

type SalesRow = {
  day: string;
  orders: number;
  sales: number;
  deliveryFees: number;
};

// The day from the view is a plain date (already in Philippine time),
// so it is formatted in UTC to stop the browser or server from shifting it.
const dayFormat = new Intl.DateTimeFormat("en-PH", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function dayLabel(day: string): string {
  return dayFormat.format(new Date(`${day}T00:00:00Z`));
}

// First day of the range, counting today in Philippine time as day 1.
function startDate(days: number): string {
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Manila",
  });
  const start = new Date(`${today}T00:00:00Z`);
  start.setUTCDate(start.getUTCDate() - (days - 1));
  return start.toISOString().slice(0, 10);
}

export default async function StaffSalesPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  await requireRole(["staff"]);

  const { view } = await searchParams;
  const current = VIEWS.find((v) => v.key === view) ?? VIEWS[1];

  const supabase = await createClient();
  let query = supabase
    .from("sales_summary")
    .select("day, orders, sales, delivery_fees");
  if (current.days !== null) {
    query = query.gte("day", startDate(current.days));
  }
  const { data, error } = await query
    .order("day", { ascending: false })
    .limit(366);

  if (error) {
    console.error("sales_summary:", error.message);
  }

  const rows: SalesRow[] = ((data ?? []) as Record<string, unknown>[]).map(
    (r) => ({
      day: String(r.day),
      orders: Number(r.orders),
      sales: Number(r.sales),
      deliveryFees: Number(r.delivery_fees),
    })
  );

  const totalOrders = rows.reduce((sum, r) => sum + r.orders, 0);
  const totalSales = rows.reduce((sum, r) => sum + r.sales, 0);
  const totalFees = rows.reduce((sum, r) => sum + r.deliveryFees, 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <PageHeader
        title="Sales summary"
        description="Daily orders and sales from delivered and completed orders."
      />

      <nav aria-label="Sales period" className="mb-6 flex flex-wrap gap-2">
        {VIEWS.map((v) => {
          const active = v.key === current.key;
          return (
            <Link
              key={v.key}
              href={`/staff/sales?view=${v.key}`}
              aria-current={active ? "page" : undefined}
              className={
                active
                  ? "rounded-full bg-ocean px-4 py-2 text-sm font-medium text-white"
                  : "rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-mist"
              }
            >
              {v.label}
            </Link>
          );
        })}
      </nav>

      {error ? (
        <EmptyState
          icon={AlertTriangle}
          title="Could not load sales"
          description="Something went wrong while reading the sales summary. Please refresh the page and try again."
        />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={TrendingUp}
          title="No sales in this period"
          description="Orders show up here once they are marked Delivered or Completed."
        />
      ) : (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-line bg-white p-4">
              <p className="text-sm text-muted">Total sales</p>
              <p className="mt-1 text-2xl font-semibold text-ink">
                {peso(totalSales)}
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-white p-4">
              <p className="text-sm text-muted">Orders</p>
              <p className="mt-1 text-2xl font-semibold text-ink">
                {totalOrders}
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-white p-4">
              <p className="text-sm text-muted">Delivery fees</p>
              <p className="mt-1 text-2xl font-semibold text-ink">
                {peso(totalFees)}
              </p>
              <p className="mt-1 text-xs text-muted">Already included in sales</p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="bg-mist text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 text-right font-medium">Orders</th>
                  <th className="px-4 py-3 text-right font-medium">Sales</th>
                  <th className="px-4 py-3 text-right font-medium">
                    Delivery fees
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((r) => (
                  <tr key={r.day}>
                    <td className="px-4 py-3 text-ink">{dayLabel(r.day)}</td>
                    <td className="px-4 py-3 text-right text-ink">{r.orders}</td>
                    <td className="px-4 py-3 text-right text-ink">
                      {peso(r.sales)}
                    </td>
                    <td className="px-4 py-3 text-right text-muted">
                      {peso(r.deliveryFees)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-xs text-muted">
            Dates use Philippine time. An order counts on the day it was marked
            Delivered or Completed. Sales are full order totals, so delivery
            fees are included.
          </p>
        </>
      )}
    </div>
  );
}