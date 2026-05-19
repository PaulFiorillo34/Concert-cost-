"use client";

import { motion, useReducedMotion } from "motion/react";
import { Sparkles } from "lucide-react";
import type { WeatherInsight } from "@/types/weather";

export function WeatherInsights({ insights }: { insights: WeatherInsight[] }) {
  const reduceMotion = useReducedMotion();

  return (
    <section className="space-y-3">
      <h2 className="text-section-title flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-primary" aria-hidden />
        Smart insights
      </h2>
      <ul className="space-y-2">
        {insights.map((insight, i) => (
          <motion.li
            key={insight.id}
            initial={reduceMotion ? false : { opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
            className={`weather-glass border-l-4 p-4 text-sm ${
              insight.severity === "positive"
                ? "border-l-success"
                : insight.severity === "negative"
                  ? "border-l-error"
                  : "border-l-base-300"
            }`}
          >
            {insight.message}
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
