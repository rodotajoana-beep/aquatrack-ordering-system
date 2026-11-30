import { DELIVERY_SLOTS } from "@/lib/checkout";
import type { OrderType } from "@/lib/orders";

export type PlaceOrderInput = {
  orderType: OrderType;
  items: { product_id: string; quantity: number }[];
  idempotencyKey: string;
  address: string | null;
  phone: string | null;
  date: string | null;
  slot: string | null;
};

type ParseResult = { ok: true; value: PlaceOrderInput } | { ok: false; error: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const fail = (error: string): ParseResult => ({ ok: false, error });
const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

function isRealDate(s: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

// Today's date in the Philippines (YYYY-MM-DD). The server runs in UTC,
// so a plain "today" would be wrong between midnight and 8 AM.
function todayInManila() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" });
}

// Checks the shape of the request only. The database (place_order) is the
// authority for prices, stock, add-on rules and the delivery fee.
export function parsePlaceOrder(body: unknown): ParseResult {
  if (typeof body !== "object" || body === null) return fail("Invalid request.");
  const b = body as Record<string, unknown>;

  const orderType = b.orderType;
  if (orderType !== "delivery" && orderType !== "pickup") {
    return fail("Please choose delivery or pickup.");
  }

  const idempotencyKey = b.idempotencyKey;
  if (typeof idempotencyKey !== "string" || !UUID.test(idempotencyKey)) {
    return fail("Invalid request key. Please reload the page and try again.");
  }

  if (!Array.isArray(b.items) || b.items.length === 0) return fail("Your cart is empty.");
  if (b.items.length > 20) return fail("Too many different items in one order.");

  const seen = new Set<string>();
  const items: PlaceOrderInput["items"] = [];
  for (const raw of b.items) {
    const it = raw as { product_id?: unknown; quantity?: unknown } | null;
    if (!it || typeof it.product_id !== "string" || !UUID.test(it.product_id)) {
      return fail("Invalid item in your cart.");
    }
    if (
      typeof it.quantity !== "number" ||
      !Number.isInteger(it.quantity) ||
      it.quantity < 1 ||
      it.quantity > 500
    ) {
      return fail("Invalid quantity in your cart.");
    }
    if (seen.has(it.product_id)) return fail("The same product appears twice in your cart.");
    seen.add(it.product_id);
    items.push({ product_id: it.product_id, quantity: it.quantity });
  }

  if (orderType === "pickup") {
    return {
      ok: true,
      value: { orderType, items, idempotencyKey, address: null, phone: null, date: null, slot: null },
    };
  }

  const address = text(b.address);
  if (address.length < 5 || address.length > 200) {
    return fail("Please enter a complete delivery address.");
  }

  const phone = text(b.phone).replace(/[\s\-()]/g, "");
  if (!/^\+?\d{7,15}$/.test(phone)) return fail("Please enter a valid phone number.");

  const date = text(b.date);
  if (!isRealDate(date)) return fail("Please choose a delivery date.");
  if (date < todayInManila()) return fail("The delivery date cannot be in the past.");

  const slot = text(b.slot);
  if (!(DELIVERY_SLOTS as readonly string[]).includes(slot)) {
    return fail("Please choose a time slot.");
  }

  return { ok: true, value: { orderType, items, idempotencyKey, address, phone, date, slot } };
}