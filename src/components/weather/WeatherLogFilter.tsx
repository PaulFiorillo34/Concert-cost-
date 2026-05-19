"use client";

import Link from "next/link";

const filters = [
  { key: "all", label: "All" },
  { key: "needs", label: "Needs weather" },
  { key: "logged", label: "Logged" },
] as const;

export function WeatherLogFilter({
  current,
}: {
  current: "all" | "needs" | "logged";
}) {
  return (
    <div className="tabs tabs-boxed w-fit">
      {filters.map(({ key, label }) => (
        <Link
          key={key}
          href={key === "all" ? "/weather/log" : `/weather/log?filter=${key}`}
          className={`tab ${current === key ? "tab-active" : ""}`}
        >
          {label}
        </Link>
      ))}
    </div>
  );
}
