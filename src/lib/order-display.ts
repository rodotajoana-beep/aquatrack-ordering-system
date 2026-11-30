import type { OrderType } from "@/lib/orders";

export const ORDER_TYPE_LABEL: Record<OrderType, string> = {
  delivery: "Delivery",
  pickup: "Pickup",
};

// The database id is a long UUID, so customers see its first 8 characters as the order number.
export function shortOrderId(id: string) {
  return `#${id.slice(0, 8).toUpperCase()}`;
}

// Always shown in Philippine time. The server runs in UTC, so without the
// time zone a 9 AM order would show as 1 AM.
export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-PH", {
    timeZone: "Asia/Manila",
    dateStyle: "medium",
    timeStyle: "short",
  });
}


// For plain dates such as the requested delivery date (YYYY-MM-DD).
export function formatDate(ymd: string) {
  return new Date(`${ymd}T00:00:00Z`).toLocaleDateString("en-PH", {
    timeZone: "UTC",
    dateStyle: "long",
  });
}