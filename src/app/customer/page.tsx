import { Check, Clock, Package, Truck } from "lucide-react";
import { requireRole } from "@/lib/auth";
import ProductGrid from "@/components/ProductGrid";
import { peso } from "@/lib/format";
import { DELIVERY_FEE } from "@/lib/checkout";

const CHIPS = [
  { icon: Clock, text: "Delivery 8:00 AM – 12:00 PM and 1:00 – 5:00 PM" },
  { icon: Truck, text: `Delivery fee ${peso(DELIVERY_FEE)} per order` },
  { icon: Package, text: "Pickup available" },
  { icon: Check, text: "Orders confirmed by staff" },
];

export default async function CustomerPage() {
  const profile = await requireRole(["customer"]);
  const firstName = profile.full_name.split(" ")[0];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-32 pt-8 sm:px-6 lg:px-8">
      <h1 className="animate-rise text-2xl font-bold sm:text-3xl">Hi, {firstName}</h1>
      <p className="mt-1 text-muted">Choose your refill, then place your order for delivery or pickup.</p>
      <ul className="mt-5 flex flex-wrap gap-2">
        {CHIPS.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-1.5 rounded-full bg-[#e0f2f7] px-3 py-1.5 text-sm text-ocean-dark">
            <Icon size={15} aria-hidden /> {text}
          </li>
        ))}
      </ul>
      <ProductGrid />
    </div>
  );
}