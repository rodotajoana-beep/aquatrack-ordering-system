import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import PageHeader from "@/components/PageHeader";
import Notice from "@/components/Notice";
import ProductForm from "@/components/ProductForm";
import ProductActiveButton from "@/components/ProductActiveButton";
import type { Product } from "@/lib/types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BACK = { href: "/staff/inventory", label: "Back to inventory" };

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole(["staff"]);
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <PageHeader title="Edit product" back={BACK} />
        <Notice variant="error">Could not load this product. Please refresh the page.</Notice>
      </div>
    );
  }
  if (!data) notFound();
  const product = data as Product;

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-10 sm:px-6">
      <PageHeader
        title="Edit product"
        description={`${product.name} · ${product.is_active ? "Active" : "Inactive"}`}
        back={BACK}
      />
      <ProductForm key={product.id} product={product} />

      <section className="rounded-2xl border border-line bg-white p-4">
        <h2 className="font-semibold text-ink">Visibility</h2>
        <p className="mb-3 mt-1 text-sm text-muted">
          {product.is_active
            ? "Customers can see and order this product. Products are never deleted, so past orders keep working."
            : "This product is hidden from customers and cannot be ordered. You can bring it back at any time."}
        </p>
        <ProductActiveButton
          key={String(product.is_active)}
          productId={product.id}
          isActive={product.is_active}
        />
      </section>
    </div>
  );
}