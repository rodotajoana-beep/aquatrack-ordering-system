// Preview values only. The database (function place_order) is the authority for
// the real delivery fee and the real order total. If the station owner changes
// the fee, change it in the database first, then here.
export const DELIVERY_FEE = 30;

// Two-hour delivery slots (station hours 8 AM to 5 PM, 12 PM to 1 PM left out as a break).
// The text of the chosen slot is saved as-is in the delivery's time slot.
export const DELIVERY_SLOTS = [
  "8:00 AM - 10:00 AM",
  "10:00 AM - 12:00 PM",
  "1:00 PM - 3:00 PM",
  "3:00 PM - 5:00 PM",
] as const;

export function formatPeso(amount: number) {
  return `₱${amount.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}