"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookHeart,
  CloudSun,
  ListMusic,
  Map,
  PlusCircle,
  User,
} from "lucide-react";
import { ThemeSelector } from "@/components/ThemeSelector";
import { LogoutButton } from "@/components/LogoutButton";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: BarChart3, short: "Home" },
  { href: "/add", label: "Add Concert", icon: PlusCircle, short: "Add" },
  { href: "/concerts", label: "My Concerts", icon: ListMusic, short: "Shows" },
  { href: "/memories", label: "Memories", icon: BookHeart, short: "Memories" },
  { href: "/weather", label: "Weather", icon: CloudSun, short: "WX" },
  { href: "/journey", label: "Journey", icon: Map, short: "Map" },
];

export function AppShell({
  children,
  userEmail,
}: {
  children: React.ReactNode;
  userEmail: string;
}) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen flex-col bg-base-100">
      <header className="border-b border-base-300 bg-base-200/50 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:py-5">
          <div className="min-w-0">
            <h1
              className="text-app-title font-[family-name:var(--font-display)]"
              style={{ fontFamily: "var(--font-display), system-ui, sans-serif" }}
            >
              Concert Cost Tracker
            </h1>
            <p className="text-body mt-1 hidden max-w-xl text-base-content/70 sm:block">
              Track what you spend on live music, rate the fun, and see which
              shows were worth every dollar.
            </p>
            <p className="text-muted mt-2 flex items-center gap-1.5 truncate">
              <User className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span className="truncate">{userEmail}</span>
            </p>
          </div>
          <div className="flex items-center gap-3 sm:shrink-0">
            <ThemeSelector className="max-w-[10rem] flex-1 sm:max-w-[11rem]" />
            <LogoutButton />
          </div>
        </div>

        <nav className="mx-auto hidden max-w-6xl px-4 pb-4 sm:block">
          <div role="tablist" className="tabs tabs-boxed w-fit gap-1">
            {navItems.map(({ href, label, icon: Icon }) => {
              const active =
                pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  role="tab"
                  className={`tab gap-2 transition-colors ${active ? "tab-active font-semibold" : ""}`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden />
                  {label}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 sm:max-w-6xl sm:py-8 sm:pb-8">
        {children}
      </main>

      <nav
        className="btm-nav btm-nav-md fixed bottom-0 left-0 right-0 z-40 border-t border-base-300 bg-base-100/95 backdrop-blur-sm sm:hidden"
        aria-label="Main navigation"
      >
        {navItems.map(({ href, label, icon: Icon, short }) => {
          const active =
            pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={active ? "active text-primary" : ""}
            >
              <Icon className="h-5 w-5" aria-hidden />
              <span className="btm-nav-label text-[10px]">{short}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
