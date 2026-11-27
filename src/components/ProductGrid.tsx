"use client";

import Image from "next/image";
import { Droplets, Lock, Minus, Plus } from "lucide-react";
import { useCart } from "./CartProvider";
import { peso } from "@/lib/format";
import type { Product } from "@/lib/types";

const GROUPS = [
  { title: "Water refills", note: "Bring your container and we refill it.", match: (p: Product) => p.category === "refill" },
  { title: "Brand-new containers", note: "Empty, or already filled with water.", match: (p: Product) => p.category === "new_container" || p.category === "new_with_water" },
  { title: "Add-ons", note: "Available when your order has a refill or a brand-new container with water.", match: (p: Product) => p.category === "addon" },
];

export default function ProductGrid() {
  const { products } = useCart();

  if (products.length === 0) {
    return (
      <p className="mt-10 rounded-2xl border border-dashed border-line bg-white p-8 text-center text-muted">
        No products are available yet. Please check back soon.
      </p>
    );
  }

  return (
    <div className="mt-8 space-y-12">
      {GROUPS.map((g) => {
        const items = products.filter(g.match);
        if (items.length === 0) return null;
        return (
          <section key={g.title}>
            <h2 className="text-lg font-bold sm:text-xl">{g.title}</h2>
            <p className="mb-4 text-sm text-muted">{g.note}</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function ProductCard({ product: p, index }: { product: Product; index: number }) {
  const { qty, setQty, addonsUnlocked } = useCart();
  const n = qty[p.id] ?? 0;
  const locked = p.category === "addon" && !addonsUnlocked;
  const soldOut = p.stock <= 0;
  const stock = soldOut
    ? { label: "Out of stock", cls: "bg-red-100 text-red-800" }
    : p.stock <= 5
      ? { label: "Low stock", cls: "bg-amber-100 text-amber-800" }
      : { label: "In stock", cls: "bg-green-100 text-green-800" };

  return (
    <article
      className={`group animate-rise flex flex-col rounded-2xl border border-line bg-white p-4 transition duration-200 hover:-translate-y-1 hover:shadow-lg ${locked ? "opacity-60" : ""}`}
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <div className="relative aspect-square overflow-hidden rounded-xl bg-white ring-1 ring-line">
        {p.image_url ? (
          <Image
            src={p.image_url}
            alt={p.name}
            fill
            sizes="(min-width:1280px) 22vw, (min-width:1024px) 30vw, (min-width:640px) 45vw, 90vw"
            className="object-contain p-3 transition duration-300 group-hover:scale-105"
          />
        ) : (
          <Droplets className="absolute inset-0 m-auto text-ocean" size={48} aria-hidden />
        )}
      </div>

      <h3 className="mt-4 font-semibold leading-snug">{p.name}</h3>
      {p.container_style && (
        <p className="mt-1 text-xs text-muted">{p.container_style === "slim" ? "Slim with faucet" : "Round dispenser"}</p>
      )}

      <div className="mt-3 flex items-center justify-between">
        <span className="text-xl font-bold">{peso(p.price)}</span>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${stock.cls}`}>{stock.label}</span>
      </div>

      <div className="mt-4">
        {n === 0 ? (
          <button
            type="button"
            disabled={locked || soldOut}
            onClick={() => setQty(p.id, 1)}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-ocean px-4 font-semibold text-white transition hover:bg-ocean-dark disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
          >
            {locked ? <Lock size={16} aria-hidden /> : <Plus size={16} aria-hidden />}
            {locked ? "Locked" : soldOut ? "Unavailable" : "Add to order"}
          </button>
        ) : (
          <div className="flex items-center justify-between rounded-xl border border-line p-1">
            <button type="button" aria-label={`Remove one ${p.name}`} onClick={() => setQty(p.id, n - 1)} className="grid size-11 place-items-center rounded-lg transition hover:bg-mist">
              <Minus size={18} aria-hidden />
            </button>
            <span aria-live="polite" className="font-semibold tabular-nums">{n}</span>
            <button type="button" aria-label={`Add one ${p.name}`} disabled={n >= p.stock} onClick={() => setQty(p.id, n + 1)} className="grid size-11 place-items-center rounded-lg transition hover:bg-mist disabled:opacity-40">
              <Plus size={18} aria-hidden />
            </button>
          </div>
        )}
        {locked && <p className="mt-2 text-xs text-muted">Add a refill or a container with water first.</p>}
      </div>
    </article>
  );
}