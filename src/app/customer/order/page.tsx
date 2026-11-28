import Link from "next/link";
import { requireRole } from "@/lib/auth";

export default async function OrderPage() {
  await requireRole(["customer"]);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold">Your order</h1>
      <p className="mt-2 text-muted">Checkout is the next page we will build.</p>
      <Link href="/customer" className="mt-6 inline-block font-semibold text-ocean underline">Back to products</Link>
    </div>
  );
}