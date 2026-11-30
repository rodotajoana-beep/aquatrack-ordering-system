import type { Role } from "@/lib/auth";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "ready_for_pickup"
  | "completed"
  | "rejected"
  | "cancelled";

export type OrderType = "delivery" | "pickup";

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparing: "Preparing",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  ready_for_pickup: "Ready for pickup",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

// Normal path of an order, per order type (used for tracking displays).
export const STATUS_FLOW: Record<OrderType, OrderStatus[]> = {
  delivery: ["pending", "confirmed", "preparing", "out_for_delivery", "delivered"],
  pickup: ["pending", "confirmed", "preparing", "ready_for_pickup", "completed"],
};

export const FINAL_STATUSES: OrderStatus[] = ["delivered", "completed", "rejected", "cancelled"];

export type Transition = {
  from: OrderStatus;
  to: OrderStatus;
  role: Role;
  orderType?: OrderType; // omitted = applies to both types
  needsReason?: boolean;
};

// Only decides which buttons to show. The database functions are the real authority.
export const TRANSITIONS: Transition[] = [
  { from: "pending", to: "cancelled", role: "customer" },
  { from: "pending", to: "confirmed", role: "staff" },
  { from: "pending", to: "rejected", role: "staff", needsReason: true },
  { from: "confirmed", to: "rejected", role: "staff", needsReason: true },
  { from: "confirmed", to: "preparing", role: "staff" },
  { from: "preparing", to: "ready_for_pickup", role: "staff", orderType: "pickup" },
  { from: "ready_for_pickup", to: "completed", role: "staff", orderType: "pickup" },
  { from: "preparing", to: "out_for_delivery", role: "delivery", orderType: "delivery" },
  { from: "out_for_delivery", to: "delivered", role: "delivery", orderType: "delivery" },
];

export function nextActions(status: OrderStatus, orderType: OrderType, role: Role): Transition[] {
  return TRANSITIONS.filter(
    (t) => t.from === status && t.role === role && (!t.orderType || t.orderType === orderType),
  );
}

export function isFinal(status: OrderStatus): boolean {
  return FINAL_STATUSES.includes(status);
}