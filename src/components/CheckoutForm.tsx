"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import type { OrderType } from "@/lib/orders";
import { DELIVERY_FEE, DELIVERY_SLOTS, formatPeso } from "@/lib/checkout";

export function CheckoutForm() {
  const { products, qty, subtotal } = useCart();

  const [orderType, setOrderType] = useState<OrderType>("delivery");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");

  const items = products.filter((p) => (qty[p.id] ?? 0) > 0);
  const isDelivery = orderType === "delivery";
  const fee = isDelivery ? DELIVERY_FEE : 0;
  const total = subtotal + fee;

  // Today in the user's own time zone, so past dates cannot be picked.
  const today = new Date().toLocaleDateString("en-CA");

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6 text-center">
        <p className="text-gray-700">Your cart is empty.</p>
        <Link
          href="/customer"
          className="mt-3 inline-block rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
        >
          Back to products
        </Link>
      </div>
    );
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none";

  return (
    <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
      <section className="rounded-xl border border-gray-200 bg-white p-4">
        <h2 className="font-semibold text-gray-900">Your cart</h2>
        <ul className="mt-3 divide-y divide-gray-100">
          {items.map((p) => (
            <li key={p.id} className="flex justify-between py-2 text-sm">
              <span>
                {p.name} × {qty[p.id]}
              </span>
              <span>{formatPeso(p.price * qty[p.id])}</span>
            </li>
          ))}
        </ul>
        <Link href="/customer" className="mt-2 inline-block text-sm text-sky-700 hover:underline">
          Change items
        </Link>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-4">
        <h2 className="font-semibold text-gray-900">Delivery or pickup</h2>
        <div className="mt-3 flex gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="orderType"
              checked={orderType === "delivery"}
              onChange={() => setOrderType("delivery")}
            />
            Delivery
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="orderType"
              checked={orderType === "pickup"}
              onChange={() => setOrderType("pickup")}
            />
            Pickup
          </label>
        </div>

        {isDelivery && (
          <div className="mt-4 space-y-3">
            <label className="block text-sm">
              Address
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="block text-sm">
              Phone number
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="block text-sm">
              Delivery date
              <input
                type="date"
                min={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                suppressHydrationWarning
                className={inputClass}
              />
            </label>
            <label className="block text-sm">
              Time slot
              <select value={slot} onChange={(e) => setSlot(e.target.value)} className={inputClass}>
                <option value="">Choose a time slot</option>
                {DELIVERY_SLOTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-4 text-sm">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatPeso(subtotal)}</span>
        </div>
        <div className="mt-1 flex justify-between">
          <span>Delivery fee</span>
          <span>{isDelivery ? formatPeso(DELIVERY_FEE) : "Free (pickup)"}</span>
        </div>
        <div className="mt-2 flex justify-between border-t border-gray-100 pt-2 font-semibold">
          <span>Total</span>
          <span>{formatPeso(total)}</span>
        </div>
        <p className="mt-2 text-xs text-gray-500">
          This is a preview. The final amount is confirmed by the system when the order is placed.
        </p>
      </section>

      <button
        type="submit"
        disabled
        className="w-full rounded-lg bg-sky-600 px-4 py-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        Place order
      </button>
    </form>
  );
}