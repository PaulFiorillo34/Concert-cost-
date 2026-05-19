import { redirect } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { PageTransition } from "@/components/PageTransition";
import { createClient } from "@/lib/supabase/server";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <AppShell userEmail={user.email ?? "your account"}>
      <PageTransition>{children}</PageTransition>
    </AppShell>
  );
}
