"use client";

import Link from "next/link";
import { formatDate } from "@/lib/concert-calculations";
import { WeatherBadge } from "@/components/weather/WeatherBadge";
import type { ConcertWithWeather } from "@/types/weather";

export function WeatherLogList({
  concerts,
  filter,
}: {
  concerts: ConcertWithWeather[];
  filter: "all" | "needs" | "logged";
}) {
  const filtered = concerts.filter((c) => {
    if (filter === "needs") return !c.weather;
    if (filter === "logged") return !!c.weather;
    return true;
  });

  if (!filtered.length) {
    return (
      <div className="app-card card">
        <div className="card-body py-12 text-center">
          <p className="text-base-content/70">
            {filter === "needs"
              ? "All concerts have weather logged!"
              : filter === "logged"
                ? "No weather logs yet."
                : "Add a concert first."}
          </p>
          {filter !== "logged" && (
            <Link href="/add" className="btn btn-primary btn-sm mt-4">
              Add concert
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {filtered.map((c) => (
        <li key={c.id}>
          <Link
            href={`/weather/${c.id}`}
            className="app-card card block transition-shadow hover:shadow-md"
          >
            <div className="card-body flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold truncate">{c.concert_name}</p>
                <p className="text-sm text-base-content/70 truncate">
                  {c.artist} · {formatDate(c.concert_date)}
                </p>
              </div>
              <WeatherBadge weather={c.weather} concertId={c.id} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
