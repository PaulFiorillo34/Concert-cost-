import { totalCost } from "@/lib/concert-calculations";
import {
  buildRouteSegments,
  longestSegmentMiles,
  totalRouteMiles,
} from "@/lib/journey-routes";
import type { JourneyMapPin, JourneyMetrics } from "@/types/journey";

function modeString(values: string[]): string | null {
  if (!values.length) return null;
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

export function buildJourneyMetrics(pins: JourneyMapPin[]): JourneyMetrics {
  const concerts = pins.filter((p) => p.kind === "concert");
  if (!concerts.length) {
    return {
      totalMiles: 0,
      statesVisited: 0,
      countriesVisited: 0,
      citiesVisited: 0,
      mostVisitedVenue: null,
      mostVisitedCity: null,
      averageTripCost: 0,
      favoriteDestination: null,
      longestTripMiles: 0,
      frequentDestinationCity: null,
    };
  }

  const states = new Set(concerts.map((p) => p.state.trim().toUpperCase()));
  const countries = new Set(
    concerts.map((p) => (p.country || "US").trim().toUpperCase()),
  );
  const cities = new Set(
    concerts.map((p) => `${p.city.trim()}, ${p.state.trim()}`.toLowerCase()),
  );

  const costs = concerts.map((p) => p.totalCost);
  const avgCost = costs.reduce((a, b) => a + b, 0) / costs.length;

  const cityFun = new Map<string, { total: number; count: number }>();
  for (const p of concerts) {
    const key = p.city.trim().toLowerCase();
    const cur = cityFun.get(key) ?? { total: 0, count: 0 };
    if (p.funRating != null) {
      cur.total += p.funRating;
      cur.count += 1;
    }
    cityFun.set(key, cur);
  }
  let favoriteDestination: string | null = null;
  let bestAvg = -1;
  for (const [city, { total, count }] of cityFun) {
    if (count < 2) continue;
    const avg = total / count;
    if (avg > bestAvg) {
      bestAvg = avg;
      favoriteDestination = city;
    }
  }

  return {
    totalMiles: Math.round(totalRouteMiles(concerts) * 10) / 10,
    statesVisited: states.size,
    countriesVisited: countries.size,
    citiesVisited: cities.size,
    mostVisitedVenue: modeString(concerts.map((p) => p.venue)),
    mostVisitedCity: modeString(concerts.map((p) => p.city)),
    averageTripCost: Math.round(avgCost * 100) / 100,
    favoriteDestination,
    longestTripMiles: Math.round(longestSegmentMiles(concerts) * 10) / 10,
    frequentDestinationCity: modeString(concerts.map((p) => p.city)),
  };
}

export function metricsForAchievements(
  pins: JourneyMapPin[],
  metrics: JourneyMetrics,
) {
  const concerts = pins.filter((p) => p.kind === "concert");
  const segments = buildRouteSegments(concerts);
  const years = new Map<number, Set<string>>();
  for (const p of concerts) {
    if (!p.date) continue;
    const y = new Date(p.date).getFullYear();
    const set = years.get(y) ?? new Set<string>();
    set.add(p.state.trim().toUpperCase());
    years.set(y, set);
  }
  let maxStatesInYear = 0;
  for (const set of years.values()) {
    maxStatesInYear = Math.max(maxStatesInYear, set.size);
  }
  const hasFestival = concerts.some((p) =>
    (p.genre ?? "").toLowerCase().includes("festival"),
  );
  return {
    ...metrics,
    maxLegMiles: segments.length
      ? Math.max(...segments.map((s) => s.miles))
      : 0,
    maxStatesInYear,
    hasFestival,
  };
}

export function enrichPinCosts(pin: JourneyMapPin, concert?: { [k: string]: unknown }): JourneyMapPin {
  if (!concert) return pin;
  return { ...pin, totalCost: totalCost(concert as Parameters<typeof totalCost>[0]) };
}
