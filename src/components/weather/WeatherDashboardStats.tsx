"use client";

import { motion, useReducedMotion } from "motion/react";
import { CloudRain, CloudSun, Star, Thermometer } from "lucide-react";
import { CONDITION_LABELS } from "@/lib/weather-labels";
import type { WeatherMetrics } from "@/types/weather";

export function WeatherDashboardStats({ metrics }: { metrics: WeatherMetrics }) {
  const reduceMotion = useReducedMotion();

  const stats = [
    {
      label: "Shows logged",
      value: String(metrics.totalLogged),
      icon: CloudSun,
    },
    {
      label: "Rain shows",
      value: String(metrics.rainShowsCount),
      icon: CloudRain,
    },
    {
      label: "Outdoor comfort avg",
      value:
        metrics.bestOutdoorComfortAvg != null
          ? `${metrics.bestOutdoorComfortAvg.toFixed(1)}/10`
          : "—",
      icon: Thermometer,
    },
    {
      label: "Top condition",
      value: metrics.mostCommonCondition
        ? CONDITION_LABELS[metrics.mostCommonCondition]
        : "—",
      icon: Star,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08 }}
          className="weather-glass p-4"
        >
          <stat.icon className="mb-2 h-5 w-5 text-primary" aria-hidden />
          <p className="text-muted text-xs">{stat.label}</p>
          <p className="text-2xl font-bold">{stat.value}</p>
        </motion.div>
      ))}
    </div>
  );
}
