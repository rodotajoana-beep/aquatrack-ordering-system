"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BookOpen, ClipboardList, Droplets, Menu, MessagesSquare, Package, ReceiptText, TrendingUp, Truck, X, type LucideIcon } from "lucide-react";
import LogoutButton from "./LogoutButton";
import type { Role } from "@/lib/auth";

// Add a link here each time a new page is built. The first link of each role is its home page.
const LINKS: Record<Role, { href: string; label: string; icon: LucideIcon }[]> = {
  customer: [
    { href: "/customer", label: "Products", icon: Droplets },
    { href: "/customer/orders", label: "My orders", icon: ClipboardList },
  ],
  staff: [
    { href: "/staff", label: "Orders", icon: ReceiptText },
    { href: "/staff/inventory", label: "Inventory", icon: Package },
    { href: "/staff/faq", label: "FAQ", icon: BookOpen },
    { href: "/staff/chat-logs", label: "Chat logs", icon: MessagesSquare },
    { href: "/staff/sales", label: "Sales", icon: TrendingUp },
  ],
  delivery: [{ href: "/delivery", label: "My deliveries", icon: Truck }],
};

const OUT = "inline-flex items-center gap-2 rounded-lg border border-[#4c6a8a] px-3 py-1.5 text-sm hover:bg-white/10";

export default function NavBar({
  fullName,
  role,
  roleLabel,
}: {
  fullName: string;
  role: Role;
  roleLabel: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const links = LINKS[role];
  const initials = fullName.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");

  const isActive = (href: string) => {
    if (href !== links[0].href) return pathname === href || pathname.startsWith(`${href}/`);
    // Home link: exact match; for staff and delivery it also covers their order detail pages.
    return pathname === href || (role !== "customer" && pathname.startsWith(`${href}/orders/`));
  };

  return (
    <header className="sticky top-0 z-40 bg-navy text-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold">
          <Droplets className="text-aqua" aria-hidden /> AquaTrack
        </Link>

        <nav aria-label="Main" className="ml-4 hidden self-stretch gap-4 lg:gap-6 md:flex">
          {links.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2 border-b-2 text-sm font-medium transition ${
                  active ? "border-aqua text-white" : "border-transparent text-[#b8cce0] hover:text-white"
                }`}
              >
                <Icon size={16} aria-hidden /> {label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto hidden items-center gap-3 md:flex">
          <div className="text-right text-sm leading-tight">
            <p className="font-medium">{fullName}</p>
            <p className="text-xs text-[#b8cce0]">{roleLabel}</p>
          </div>
          <span className="grid size-9 place-items-center rounded-full bg-aqua text-xs font-bold text-navy">{initials}</span>
          <LogoutButton className={OUT} />
        </div>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          className="ml-auto grid size-11 place-items-center rounded-lg hover:bg-white/10 md:hidden"
        >
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/10 px-4 pb-4 pt-3 md:hidden">
          <p className="text-sm font-medium">{fullName}</p>
          <p className="mb-3 text-xs text-[#b8cce0]">{roleLabel}</p>
          <div className="grid gap-1">
            {links.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`flex min-h-11 items-center gap-3 rounded-lg px-3 ${
                  isActive(href) ? "bg-white/10 text-white" : "text-[#b8cce0]"
                }`}
              >
                <Icon size={18} aria-hidden /> {label}
              </Link>
            ))}
          </div>
          <LogoutButton className={`${OUT} mt-3 min-h-11 w-full justify-center`} />
        </div>
      )}
    </header>
  );
}