import { totalCost } from "@/lib/concert-calculations";
import { CONDITION_LABELS } from "@/lib/weather-labels";
import { getSeason, SEASON_LABELS } from "@/lib/weather-season";
import type {
  WeatherCondition,
  WeatherMetrics,
  WeatherRow,
} from "@/types/weather";

function avg(nums: number[]): number {
  if (!nums.length) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

export function buildWeatherMetrics(rows: WeatherRow[]): WeatherMetrics {
  if (!rows.length) {
    return {
      totalLogged: 0,
      rainShowsCount: 0,
      mostCommonCondition: null,
      bestOutdoorComfortAvg: null,
      avgFunByCondition: [],
      spendingBySeason: [],
      outdoorComfortByCondition: [],
      severityVsFun: [],
      conditionCounts: [],
      moodTimeline: [],
      dominantCondition: null,
    };
  }

  const conditionMap = new Map<WeatherCondition, WeatherRow[]>();
  for (const row of rows) {
    const c = row.weather.weather_condition;
    const list = conditionMap.get(c) ?? [];
    list.push(row);
    conditionMap.set(c, list);
  }

  const conditionCounts = [...conditionMap.entries()]
    .map(([condition, list]) => ({
      condition,
      label: CONDITION_LABELS[condition],
      count: list.length,
    }))
    .sort((a, b) => b.count - a.count);

  const dominantCondition = conditionCounts[0]?.condition ?? null;

  const avgFunByCondition = [...conditionMap.entries()].map(
    ([condition, list]) => ({
      condition,
      label: CONDITION_LABELS[condition],
      avgFun: avg(list.map((r) => r.concert.fun_rating)),
      count: list.length,
    }),
  );

  const seasonMap = new Map<string, { total: number; count: number }>();
  for (const row of rows) {
    const season = getSeason(row.concert.concert_date);
    const label = SEASON_LABELS[season];
    const cur = seasonMap.get(label) ?? { total: 0, count: 0 };
    cur.total += totalCost(row.concert);
    cur.count += 1;
    seasonMap.set(label, cur);
  }

  const spendingBySeason = [...seasonMap.entries()].map(([season, v]) => ({
    season,
    total: Math.round(v.total * 100) / 100,
    count: v.count,
  }));

  const outdoorRows = rows.filter(
    (r) => r.weather.indoor_or_outdoor === "outdoor",
  );
  const outdoorByCondition = new Map<WeatherCondition, number[]>();
  for (const row of outdoorRows) {
    const c = row.weather.weather_condition;
    const list = outdoorByCondition.get(c) ?? [];
    list.push(row.weather.comfort_level);
    outdoorByCondition.set(c, list);
  }

  const outdoorComfortByCondition = [...outdoorByCondition.entries()].map(
    ([condition, comforts]) => ({
      condition,
      label: CONDITION_LABELS[condition],
      avgComfort: avg(comforts),
      count: comforts.length,
    }),
  );

  const outdoorComforts = outdoorRows.map((r) => r.weather.comfort_level);
  const bestOutdoorComfortAvg = outdoorComforts.length
    ? avg(outdoorComforts)
    : null;

  const severityVsFun = rows.map((r) => ({
    name: r.concert.concert_name.slice(0, 12),
    severity: r.weather.weather_severity_rating,
    funRating: r.concert.fun_rating,
  }));

  const moodTimeline = [...rows]
    .sort(
      (a, b) =>
        new Date(a.concert.concert_date).getTime() -
        new Date(b.concert.concert_date).getTime(),
    )
    .map((r) => ({
      date: r.concert.concert_date,
      mood: r.weather.mood_impact,
      label: r.concert.concert_name,
    }));

  const rainShowsCount = rows.filter(
    (r) => r.weather.weather_condition === "rainy",
  ).length;

  return {
    totalLogged: rows.length,
    rainShowsCount,
    mostCommonCondition: dominantCondition,
    bestOutdoorComfortAvg,
    avgFunByCondition,
    spendingBySeason,
    outdoorComfortByCondition,
    severityVsFun,
    conditionCounts,
    moodTimeline,
    dominantCondition,
  };
}
