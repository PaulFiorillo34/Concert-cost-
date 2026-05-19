"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, CloudSun, ListChecks } from "lucide-react";

const items = [
  { href: "/weather", label: "Dashboard", icon: BarChart3 },
  { href: "/weather/log", label: "Log weather", icon: ListChecks },
];

export function WeatherNav() {
  const pathname = usePathname();

  return (
    <nav className="tabs tabs-boxed w-full max-w-md">
      {items.map(({ href, label, icon: Icon }) => {
        const active =
          href === "/weather"
            ? pathname === "/weather"
            : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`tab flex-1 gap-2 ${active ? "tab-active" : ""}`}
          >
            <Icon className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">{label}</span>
            <span className="sm:hidden">{label.split(" ")[0]}</span>
          </Link>
        );
      })}
      <span className="tab tab-disabled gap-1 opacity-60" title="Premium">
        <CloudSun className="h-4 w-4" aria-hidden />
        <span className="hidden sm:inline">Extras</span>
      </span>
    </nav>
  );
}
