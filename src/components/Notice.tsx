import type { ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";

const VARIANT = {
  success: { box: "border-emerald-200 bg-emerald-50 text-emerald-900", Icon: CheckCircle2, role: "status" },
  error: { box: "border-red-200 bg-red-50 text-red-900", Icon: AlertCircle, role: "alert" },
  info: { box: "border-sky-200 bg-sky-50 text-sky-900", Icon: Info, role: "status" },
} as const;

export default function Notice({
  variant = "info",
  children,
}: {
  variant?: keyof typeof VARIANT;
  children: ReactNode;
}) {
  const { box, Icon, role } = VARIANT[variant];
  return (
    <div role={role} className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${box}`}>
      <Icon size={18} className="mt-0.5 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  );
}