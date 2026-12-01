import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import PageHeader from "@/components/PageHeader";
import ProductForm from "@/components/ProductForm";

export default async function NewProductPage() {
  await requireRole(["staff"]);

  // Suggest a sort order after the last product.
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const suggested = Number(data?.sort_order ?? 0) + 10;

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-10 sm:px-6">
      <PageHeader
        title="Add product"
        description="The new product starts as active and shows in the customer catalog."
        back={{ href: "/staff/inventory", label: "Back to inventory" }}
      />
      <ProductForm suggestedSortOrder={suggested} />
    </div>
  );
}