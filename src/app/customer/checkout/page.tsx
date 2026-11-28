import { ShoppingCart } from "lucide-react";
import { requireRole } from "@/lib/auth";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";

export default async function CheckoutPage() {
  await requireRole(["customer"]);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <PageHeader
        title="Checkout"
        description="Review your cart and place your order."
        back={{ href: "/customer", label: "Back to products" }}
      />
      <EmptyState
        icon={ShoppingCart}
        title="Coming in the next step"
        description="This page will show your cart, the delivery or pickup choice, and the place order button."
      />
    </div>
  );
}