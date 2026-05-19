"use client";

import type { JourneyMetrics, JourneyMapPin } from "@/types/journey";

export function JourneyExtras({
  pins,
  metrics,
}: {
  pins: JourneyMapPin[];
  metrics: JourneyMetrics;
}) {
  const best = pins
    .filter((p) => p.kind === "concert")
    .sort((a, b) => (b.funRating ?? 0) - (a.funRating ?? 0))[0];

  return (
    <section className="space-y-3">
      <h2 className="text-section-title">Premium extras</h2>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="journey-glass p-4 opacity-90">
          <p className="text-muted text-xs uppercase">Heatmap mode</p>
          <p className="mt-2 text-sm">Coming soon — concert density overlay.</p>
        </div>
        <div className="journey-glass p-4">
          <p className="text-muted text-xs uppercase">Concert passport</p>
          <p className="mt-2 text-2xl font-bold">{metrics.statesVisited} stamps</p>
          <p className="text-sm text-base-content/70">
            {metrics.countriesVisited} countries · {metrics.citiesVisited} cities
          </p>
        </div>
        <div className="journey-glass p-4">
          <p className="text-muted text-xs uppercase">Concert wrapped</p>
          <p className="mt-2 text-sm">
            {best
              ? `${best.artist} in ${best.city} was a highlight — ${metrics.totalMiles} miles on your journey.`
              : "Log more shows for your yearly recap."}
          </p>
        </div>
      </div>
    </section>
  );
}
