"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Award, List, Map, Play } from "lucide-react";

const items = [
  { href: "/journey", label: "Map", icon: Map, exact: true },
  { href: "/journey/bucket", label: "Bucket list", icon: List },
  { href: "/journey/replay", label: "Replay", icon: Play },
  { href: "/journey/achievements", label: "Achievements", icon: Award },
];

export function JourneyNav() {
  const pathname = usePathname();

  return (
    <nav className="tabs tabs-boxed w-full max-w-2xl flex-wrap">
      {items.map(({ href, label, icon: Icon, exact }) => {
        const active = exact
          ? pathname === href
          : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`tab gap-2 ${active ? "tab-active" : ""}`}
          >
            <Icon className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
