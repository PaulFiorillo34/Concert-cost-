"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  Building2,
  DollarSign,
  MapPin,
  Route,
} from "lucide-react";
import { formatCurrency } from "@/lib/concert-calculations";
import type { JourneyMetrics } from "@/types/journey";

export function JourneyStatsCards({ metrics }: { metrics: JourneyMetrics }) {
  const reduceMotion = useReducedMotion();

  const stats = [
    {
      label: "Total miles",
      value: metrics.totalMiles.toLocaleString(),
      icon: Route,
    },
    {
      label: "States visited",
      value: String(metrics.statesVisited),
      icon: MapPin,
    },
    {
      label: "Cities visited",
      value: String(metrics.citiesVisited),
      icon: Building2,
    },
    {
      label: "Avg trip cost",
      value: formatCurrency(metrics.averageTripCost),
      icon: DollarSign,
    },
    {
      label: "Longest leg",
      value: `${metrics.longestTripMiles} mi`,
      icon: Route,
    },
    {
      label: "Top city",
      value: metrics.frequentDestinationCity ?? "—",
      icon: MapPin,
    },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="journey-glass p-4"
        >
          <stat.icon className="mb-2 h-5 w-5 text-primary" aria-hidden />
          <p className="text-muted text-xs">{stat.label}</p>
          <p className="text-xl font-bold truncate">{stat.value}</p>
        </motion.div>
      ))}
    </div>
  );
}
