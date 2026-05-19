"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      className="btn btn-outline btn-sm gap-1 focus-ring"
      onClick={handleLogout}
    >
      <LogOut className="h-4 w-4" aria-hidden />
      Log out
    </button>
  );
}
