import Link from "next/link";
import { Package } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import Notice from "@/components/Notice";
import {
  CATEGORY_LABEL,
  STYLE_LABEL,
  type ContainerStyle,
  type ProductCategory,
} from "@/lib/inventory";
import { peso } from "@/lib/format";

type View = "active" | "inactive" | "all";

const VIEWS: { key: View; label: string }[] = [
  { key: "active", label: "Active" },
  { key: "inactive", label: "Inactive" },
  { key: "all", label: "All" },
];

// Same limit the customer catalog uses for its "Low stock" label.
const LOW_STOCK = 5;

type ProductRow = {
  id: string;
  name: string;
  category: ProductCategory;
  container_style: ContainerStyle | null;
  price: number;
  stock: number;
  is_active: boolean;
  sort_order: number;
};

export default async function StaffInventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  await requireRole(["staff"]);
  const { view: viewParam } = await searchParams;
  const current = VIEWS.find((v) => v.key === viewParam) ?? VIEWS[0];

  const supabase = await createClient();
  const base = supabase
    .from("products")
    .select("id, name, category, container_style, price, stock, is_active, sort_order")
    .order("sort_order")
    .order("name");

  // Staff can read inactive products too (RLS allows it).
  const { data, error } = await (current.key === "active"
    ? base.eq("is_active", true)
    : current.key === "inactive"
      ? base.eq("is_active", false)
      : base);

  const products = (data ?? []) as ProductRow[];

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-4 py-10 sm:px-6">
      <PageHeader
        title="Inventory"
        description="Products, prices, and stock."
        action={
          <Link
            href="/staff/inventory/new"
            className="rounded-lg bg-ocean px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Add product
          </Link>
        }
      />

      <div className="flex flex-wrap gap-2">
        {VIEWS.map((v) => (
          <Link
            key={v.key}
            href={`/staff/inventory?view=${v.key}`}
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
        <Notice variant="error">Could not load the products. Please refresh the page.</Notice>
      )}

      {!error && products.length === 0 && (
        <EmptyState
          icon={Package}
          title={current.key === "inactive" ? "No inactive products" : "No products found"}
          description={
            current.key === "inactive"
              ? "Products you deactivate will appear here."
              : "There are no products in this view."
          }
        />
      )}

      <ul className="space-y-3">
        {products.map((p) => (
          <li key={p.id} className="rounded-2xl border border-line bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-ink">{p.name}</p>
                <p className="mt-1 text-sm text-muted">
                  {CATEGORY_LABEL[p.category] ?? p.category}
                  {p.container_style ? ` · ${STYLE_LABEL[p.container_style]}` : ""}
                </p>
              </div>
              <span
                className={
                  p.is_active
                    ? "rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700"
                    : "rounded-full bg-mist px-3 py-1 text-xs font-semibold text-muted"
                }
              >
                {p.is_active ? "Active" : "Inactive"}
              </span>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-muted">Price</dt>
                <dd className="text-ink">{peso(Number(p.price))}</dd>
              </div>
              <div>
                <dt className="text-muted">Available to sell now</dt>
                <dd
                  className={
                    p.stock === 0
                      ? "font-semibold text-red-700"
                      : p.stock <= LOW_STOCK
                        ? "font-semibold text-amber-700"
                        : "text-ink"
                  }
                >
                  {p.stock === 0
                    ? "Out of stock"
                    : p.stock <= LOW_STOCK
                      ? `Low stock (${p.stock})`
                      : p.stock}
                </dd>
              </div>
            </dl>
            <div className="mt-3 border-t border-line pt-3">
              <Link
                href={`/staff/inventory/${p.id}`}
                className="inline-block rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink hover:bg-mist"
              >
                Edit
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}