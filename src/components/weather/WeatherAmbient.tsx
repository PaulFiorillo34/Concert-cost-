"use client";

import { CONDITION_AMBIENT_CLASS } from "@/lib/weather-labels";
import type { WeatherCondition } from "@/types/weather";
import { useReducedMotion } from "motion/react";

export function WeatherAmbient({
  condition,
  children,
}: {
  condition: WeatherCondition | null;
  children: React.ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const ambientClass = condition
    ? CONDITION_AMBIENT_CLASS[condition]
    : "weather-ambient-cloud";

  return (
    <div className="relative overflow-hidden rounded-2xl">
      {!reduceMotion && (
        <div
          className={`pointer-events-none absolute inset-0 opacity-40 ${ambientClass}`}
          aria-hidden
        />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
