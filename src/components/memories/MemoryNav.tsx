"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookHeart, History, Plus, Sparkles } from "lucide-react";

const links = [
  { href: "/memories", label: "Timeline", icon: History, exact: true },
  { href: "/memories/add", label: "Add Memory", icon: Plus, exact: false },
  {
    href: "/memories/highlights",
    label: "Highlights",
    icon: Sparkles,
    exact: false,
  },
];

export function MemoryNav() {
  const pathname = usePathname();

  return (
    <nav
      className="glass-panel mb-6 flex flex-wrap gap-2 p-2"
      aria-label="Memories sections"
    >
      <span className="flex w-full items-center gap-2 px-2 py-1 text-sm font-semibold sm:w-auto">
        <BookHeart className="h-4 w-4 text-primary" aria-hidden />
        Concert Memories
      </span>
      {links.map(({ href, label, icon: Icon, exact }) => {
        const active = exact
          ? pathname === href
          : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className={`btn btn-sm gap-2 ${active ? "btn-primary" : "btn-ghost"}`}
          >
            <Icon className="h-4 w-4" aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
