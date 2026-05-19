"use client";

import Link from "next/link";
import type { WeatherMetrics, WeatherRow } from "@/types/weather";
import { CONDITION_LABELS } from "@/lib/weather-labels";

export function WeatherExtras({
  rows,
  metrics,
  topInsight,
}: {
  rows: WeatherRow[];
  metrics: WeatherMetrics;
  topInsight?: string;
}) {
  const bestWeather = rows
    .filter((r) => r.weather.overall_weather_effect === "improved")
    .sort((a, b) => b.concert.fun_rating - a.concert.fun_rating)[0];

  return (
    <section className="space-y-4">
      <h2 className="text-section-title">Premium extras</h2>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="weather-glass p-4">
          <p className="text-muted text-xs uppercase tracking-wide">
            Best weather concert ever
          </p>
          {bestWeather ? (
            <>
              <p className="mt-2 font-semibold">{bestWeather.concert.concert_name}</p>
              <p className="text-sm text-base-content/70">
                Fun {bestWeather.concert.fun_rating}/10 ·{" "}
                {CONDITION_LABELS[bestWeather.weather.weather_condition]}
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm text-base-content/60">
              Log shows where weather improved your experience.
            </p>
          )}
        </div>

        <div className="weather-glass p-4 opacity-80">
          <p className="text-muted text-xs uppercase tracking-wide">
            Seasonal heatmap
          </p>
          <div className="mt-3 grid grid-cols-4 gap-1">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="aspect-square rounded bg-base-300/50"
                title="Coming soon"
              />
            ))}
          </div>
          <p className="text-muted mt-2 text-xs">Coming soon</p>
        </div>

        <div className="weather-glass p-4">
          <p className="text-muted text-xs uppercase tracking-wide">
            Rain shows attended
          </p>
          <p className="mt-2 text-3xl font-bold">{metrics.rainShowsCount}</p>
          <p className="text-sm text-base-content/70">
            {topInsight ?? "Keep logging rainy gigs to unlock mood trends."}
          </p>
        </div>

        <div className="weather-glass p-4 md:col-span-2">
          <p className="text-muted text-xs uppercase tracking-wide">
            Weather mood timeline
          </p>
          {metrics.moodTimeline.length ? (
            <div className="mt-3 flex items-end gap-1 h-16">
              {metrics.moodTimeline.map((pt) => (
                <div
                  key={pt.date}
                  className="flex-1 rounded-t bg-primary/60"
                  style={{ height: `${pt.mood * 10}%` }}
                  title={`${pt.label}: mood ${pt.mood}/10`}
                />
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm">No mood data yet.</p>
          )}
        </div>

        <div className="weather-glass p-4">
          <p className="text-muted text-xs uppercase tracking-wide">
            Recommendations
          </p>
          <p className="mt-2 text-sm">
            {metrics.dominantCondition
              ? `You often see ${CONDITION_LABELS[metrics.dominantCondition].toLowerCase()} skies — plan gear accordingly.`
              : "Log more outdoor shows for tailored tips."}
          </p>
          <Link href="/weather/log" className="btn btn-ghost btn-sm mt-2">
            Log weather
          </Link>
        </div>
      </div>
    </section>
  );
}
