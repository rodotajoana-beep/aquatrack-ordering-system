import { Check } from "lucide-react";
import { STATUS_FLOW, STATUS_LABEL, type OrderStatus, type OrderType } from "@/lib/orders";

// Shows the normal path of an order (STATUS_FLOW) and how far it has got.
// Rejected and cancelled orders are not on this path, so the page shows a message for them.
export default function OrderProgress({
  orderType,
  status,
}: {
  orderType: OrderType;
  status: OrderStatus;
}) {
  const steps = STATUS_FLOW[orderType];
  const current = steps.indexOf(status);

  return (
    <ol className="grid gap-3 sm:grid-cols-5">
      {steps.map((step, i) => {
        const reached = i <= current;
        const isCurrent = i === current;
        const isLast = i === steps.length - 1;
        const showCheck = reached && (!isCurrent || isLast);
        return (
          <li key={step} className="flex items-center gap-2 sm:flex-col sm:text-center">
            <span
              className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold ${
                reached ? "bg-ocean text-white" : "bg-mist text-muted"
              } ${isCurrent && !isLast ? "ring-4 ring-ocean/20" : ""}`}
            >
              {showCheck ? <Check size={16} aria-hidden /> : i + 1}
            </span>
            <span className={`text-sm ${isCurrent ? "font-semibold text-ink" : "text-muted"}`}>
              {STATUS_LABEL[step]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}