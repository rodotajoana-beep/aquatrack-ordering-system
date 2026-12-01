"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Notice from "@/components/Notice";
import {
  CATEGORY_LABEL,
  STYLE_LABEL,
  type ContainerStyle,
  type ProductCategory,
} from "@/lib/inventory";
import type { Product } from "@/lib/types";

const INPUT =
  "mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink focus:border-ocean focus:outline-none";
const LIST = "/staff/inventory?view=all";

// An empty box becomes NaN, so the API answers "must be a whole number".
const num = (v: string) => (v.trim() === "" ? NaN : Number(v));

export default function ProductForm({
  product,
  suggestedSortOrder,
}: {
  product?: Product;
  suggestedSortOrder?: number;
}) {
  const router = useRouter();
  const editing = Boolean(product);

  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [category, setCategory] = useState<ProductCategory | "">(product?.category ?? "");
  const [style, setStyle] = useState<ContainerStyle | "">(product?.container_style ?? "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [stock, setStock] = useState(product ? String(product.stock) : "0");
  const [sortOrder, setSortOrder] = useState(
    product ? String(product.sort_order) : String(suggestedSortOrder ?? 10),
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Only the fields that differ from the loaded product. This way, saving a new price
  // never writes an old stock number over a newer one.
  function changedFields(p: Product): Record<string, unknown> {
    const changes: Record<string, unknown> = {};
    if (name.trim() !== p.name) changes.name = name;
    if (description.trim() !== (p.description ?? "")) changes.description = description;
    if (num(price) !== Number(p.price)) changes.price = num(price);
    if (num(stock) !== p.stock) changes.stock = num(stock);
    if (num(sortOrder) !== p.sort_order) changes.sortOrder = num(sortOrder);
    return changes;
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    let body: Record<string, unknown>;
    if (product) {
      body = changedFields(product);
      if (Object.keys(body).length === 0) {
        setError("You have not changed anything.");
        return;
      }
    } else {
      if (category === "") {
        setError("Choose a category.");
        return;
      }
      // Category and style are only sent when adding. The API does not allow changing them.
      body = {
        name,
        description,
        price: num(price),
        stock: num(stock),
        sortOrder: num(sortOrder),
        category,
        containerStyle: style === "" ? null : style,
      };
    }

    setBusy(true);
    try {
      const res = await fetch(product ? `/api/products/${product.id}` : "/api/products", {
        method: product ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "Could not save the product. Please try again.");
        setBusy(false);
        return;
      }
      router.push(LIST);
      router.refresh();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-line bg-white p-4">
      {error && <Notice variant="error">{error}</Notice>}

      <label className="block text-sm text-ink">
        Name
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={120}
          required
          className={INPUT}
        />
      </label>

      <label className="block text-sm text-ink">
        Description (optional)
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={500}
          rows={3}
          className={INPUT}
        />
      </label>

      {editing && product ? (
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-muted">Category (cannot be changed)</dt>
            <dd className="text-ink">{CATEGORY_LABEL[product.category]}</dd>
          </div>
          <div>
            <dt className="text-muted">Style (cannot be changed)</dt>
            <dd className="text-ink">
              {product.container_style ? STYLE_LABEL[product.container_style] : "None"}
            </dd>
          </div>
        </dl>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm text-ink">
            Category
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ProductCategory | "")}
              className={INPUT}
            >
              <option value="">Choose a category</option>
              {(Object.keys(CATEGORY_LABEL) as ProductCategory[]).map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABEL[c]}
                </option>
              ))}
            </select>
            <span className="mt-1 block text-xs text-muted">
              Refills and containers with water unlock add-ons. This cannot be changed later.
            </span>
          </label>
          <label className="block text-sm text-ink">
            Style (optional)
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value as ContainerStyle | "")}
              className={INPUT}
            >
              <option value="">No style</option>
              {(Object.keys(STYLE_LABEL) as ContainerStyle[]).map((s) => (
                <option key={s} value={s}>
                  {STYLE_LABEL[s]}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-sm text-ink">
          Price (pesos)
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={100000}
            step={1}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
            className={INPUT}
          />
        </label>
        <label className="block text-sm text-ink">
          Available to sell now
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={100000}
            step={1}
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            required
            className={INPUT}
          />
        </label>
        <label className="block text-sm text-ink">
          Sort order
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={10000}
            step={1}
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            required
            className={INPUT}
          />
        </label>
      </div>
      <p className="text-xs text-muted">
        Stock is what can be sold now. Orders already placed are already subtracted. A lower sort
        order shows first.
      </p>

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-ocean px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
        >
          {busy ? "Saving..." : editing ? "Save changes" : "Add product"}
        </button>
        <Link
          href={LIST}
          className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink hover:bg-mist"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}