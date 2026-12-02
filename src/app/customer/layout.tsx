import type { ReactNode } from "react";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { CartProvider } from "@/components/CartProvider";
import CartBar from "@/components/CartBar";
import ChatWidget from "@/components/ChatWidget";
import type { Product } from "@/lib/types";

export default async function CustomerLayout({ children }: { children: ReactNode }) {
  await requireRole(["customer"]);
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");

  return (
    <CartProvider products={(data ?? []) as Product[]}>
      {children}
      <CartBar />
      <ChatWidget />
    </CartProvider>
  );
}