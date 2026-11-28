"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const DEFAULT_CLASS =
  "inline-flex items-center gap-2 rounded-xl bg-ocean px-4 py-2 font-semibold text-white transition hover:bg-ocean-dark";

export default function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();

  async function logout() {
    await createClient().auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <button type="button" onClick={logout} className={className ?? DEFAULT_CLASS}>
      <LogOut size={16} aria-hidden /> Log out
    </button>
  );
}