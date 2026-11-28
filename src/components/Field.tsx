import type { InputHTMLAttributes } from "react";
import type { LucideIcon } from "lucide-react";

export default function Field({
  label,
  icon: Icon,
  ...props
}: { label: string; icon: LucideIcon } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="mb-4 block text-sm font-medium">
      <span className="mb-1.5 flex items-center gap-1.5">
        <Icon size={15} className="text-muted" aria-hidden /> {label}
      </span>
      <input
        {...props}
        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 outline-none transition focus:border-ocean focus:ring-2 focus:ring-aqua/40"
      />
    </label>
  );
}