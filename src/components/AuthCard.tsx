import type { ReactNode } from "react";
import { Droplets, MessageCircle, ShoppingCart, Truck } from "lucide-react";

const FEATURES = [
  { icon: ShoppingCart, text: "Order refills online" },
  { icon: Truck, text: "Track every delivery status" },
  { icon: MessageCircle, text: "Ask the FAQ assistant" },
];

const WAVE = "M0 70q150-60 300 0t300 0 300 0 300 0 300 0 300 0 300 0 300 0V140H0z";

export default function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="relative isolate flex flex-col justify-between gap-10 overflow-hidden bg-navy px-6 py-8 text-white sm:px-12 lg:py-14">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <Droplets size={36} className="animate-float absolute right-[18%] top-[14%] text-aqua/50" />
          <Droplets size={24} className="animate-float absolute right-[8%] top-[30%] text-aqua/40 [animation-delay:1.2s]" />
          <Droplets size={48} className="animate-float absolute right-[26%] top-[46%] text-aqua/30 [animation-delay:2.2s]" />
          <svg className="animate-wave absolute bottom-0 left-0 opacity-30" width="2400" height="140" viewBox="0 0 2400 140">
            <path d={WAVE} fill="#22d3ee" />
          </svg>
          <svg className="animate-wave-slow absolute -bottom-3.5 -left-[600px] opacity-25" width="2400" height="140" viewBox="0 0 2400 140">
            <path d={WAVE} fill="#0e7490" />
          </svg>
        </div>

        <div className="flex items-center gap-2 text-lg font-bold">
          <Droplets className="text-aqua" aria-hidden /> AquaTrack
        </div>
        <div>
          <h2 className="max-w-md text-3xl font-bold leading-tight sm:text-4xl">
            Fresh water, tracked from order to doorstep.
          </h2>
          <p className="mt-4 max-w-md text-[#b8cce0]">
            Order refills, follow your delivery, and get answers from the station in one place.
          </p>
          <ul className="mt-6 hidden gap-3 sm:grid">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm">
                <span className="grid size-8 place-items-center rounded-full bg-aqua/15 text-aqua">
                  <Icon size={16} aria-hidden />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="hidden text-sm text-[#b8cce0] sm:block">
          AquaJ Water Refilling Station · Barangay Quezon, Panabo City
        </p>
      </section>

      <section className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="animate-rise w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="mb-6 mt-1 text-sm text-muted">{subtitle}</p>
          {children}
        </div>
      </section>
    </main>
  );
}