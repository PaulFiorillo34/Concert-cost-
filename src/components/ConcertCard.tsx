"use client";

import { WeatherBadge } from "@/components/weather/WeatherBadge";
import type { Concert } from "@/types/concert";
import type { ConcertWeather } from "@/types/weather";
import {
  costPerHour,
  formatCurrency,
  formatDate,
  formatNumber,
  funPointsPer100,
  getMainCostCategories,
  totalCost,
} from "@/lib/concert-calculations";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { BookHeart, Map as MapIcon, MapPin, Star } from "lucide-react";

export function ConcertCard({
  concert,
  weather = null,
  index = 0,
}: {
  concert: Concert;
  weather?: ConcertWeather | null;
  index?: number;
}) {
  const reduceMotion = useReducedMotion();
  const total = totalCost(concert);
  const perHour = costPerHour(concert);
  const funPer100 = funPointsPer100(concert);
  const categories = getMainCostCategories(concert);

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05 }}
      className="app-card card border-t-4 border-t-primary transition-shadow hover:shadow-md"
    >
      <div className="card-body gap-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="text-section-title truncate">{concert.concert_name}</h3>
            <p className="truncate text-base-content/70">{concert.artist}</p>
          </div>
          <div className="badge badge-primary badge-lg shrink-0 gap-1">
            <Star className="h-3.5 w-3.5 fill-current" aria-hidden />
            {concert.fun_rating}/10
          </div>
        </div>

        <p className="flex items-center gap-1 text-sm text-base-content/70">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden />
          <span className="line-clamp-1">
            {concert.venue} · {concert.city}, {concert.state}
          </span>
        </p>
        <p className="text-sm text-base-content/60">
          {formatDate(concert.concert_date)}
        </p>

        <WeatherBadge weather={weather} concertId={concert.id} />

        <div className="grid grid-cols-1 gap-2 rounded-xl bg-base-200/50 p-3 sm:grid-cols-3">
          <Metric label="Total cost" value={formatCurrency(total)} highlight />
          <Metric
            label="Cost per hour"
            value={perHour !== null ? formatCurrency(perHour) : "—"}
          />
          <Metric
            label="Fun Points per $100"
            value={funPer100 !== null ? formatNumber(funPer100) : "—"}
          />
        </div>

        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {categories.map(({ label, amount }) => (
              <span key={label} className="badge badge-outline badge-sm">
                {label}: {formatCurrency(amount)}
              </span>
            ))}
          </div>
        )}

        {concert.notes && (
          <p className="rounded-lg bg-base-200/80 p-3 text-sm text-base-content/80">
            {concert.notes}
          </p>
        )}
        <div className="flex flex-wrap gap-2 mt-1">
          <Link
            href={`/memories/add?concertId=${concert.id}`}
            className="btn btn-outline btn-sm gap-2"
          >
            <BookHeart className="h-4 w-4" aria-hidden />
            Add memory
          </Link>
          <Link
            href={`/journey?concertId=${concert.id}`}
            className="btn btn-ghost btn-sm gap-2"
          >
            <MapIcon className="h-4 w-4" aria-hidden />
            Map
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

function Metric({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="text-center sm:text-left">
      <p className="text-muted">{label}</p>
      <p
        className={`text-lg font-semibold ${highlight ? "text-primary" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}
