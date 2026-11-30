import type { OrderStatus } from "@/lib/orders";

export type StaffView = "pending" | "active" | "done" | "all";

// The filter tabs on the staff orders page. "statuses: null" means no filter.
export const STAFF_VIEWS: Record<
  StaffView,
  { label: string; statuses: OrderStatus[] | null; empty: string }
> = {
  pending: { label: "Pending", statuses: ["pending"], empty: "No pending orders right now." },
  active: {
    label: "In progress",
    statuses: ["confirmed", "preparing", "out_for_delivery", "ready_for_pickup"],
    empty: "No orders are in progress.",
  },
  done: {
    label: "Finished",
    statuses: ["delivered", "completed", "rejected", "cancelled"],
    empty: "No finished orders yet.",
  },
  all: { label: "All", statuses: null, empty: "There are no orders yet." },
};

export const DEFAULT_STAFF_VIEW: StaffView = "pending";

export function parseStaffView(value: string | string[] | undefined): StaffView {
  return typeof value === "string" && Object.keys(STAFF_VIEWS).includes(value)
    ? (value as StaffView)
    : DEFAULT_STAFF_VIEW;
}