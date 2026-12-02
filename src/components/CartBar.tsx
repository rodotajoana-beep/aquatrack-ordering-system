"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ShoppingCart } from "lucide-react";
import { useCart } from "./CartProvider";
import { peso } from "@/lib/format";

export default function CartBar() {
  const { itemCount, subtotal } = useCart();
  const pathname = usePathname();
  if (itemCount === 0 || pathname.startsWith("/customer/checkout")) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 p-3 sm:p-4">
      <div className="animate-rise mx-auto flex max-w-3xl items-center justify-between gap-3 rounded-2xl bg-navy p-3 pl-4 text-white shadow-xl sm:p-4 sm:pl-5">
        <div className="flex items-center gap-3">
          <span className="relative grid size-10 place-items-center rounded-xl bg-white/10">
            <ShoppingCart size={20} aria-hidden />
            <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-aqua text-xs font-bold text-navy">{itemCount}</span>
          </span>
          <div>
            <p className="text-xs text-[#b8cce0]">Subtotal</p>
            <p className="font-bold">{peso(subtotal)}</p>
          </div>
        </div>
        <Link href="/customer/checkout" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-aqua px-4 font-semibold text-navy transition hover:bg-white">
          Checkout <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
    </div>
  );
}