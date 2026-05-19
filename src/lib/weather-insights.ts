import { CONDITION_LABELS } from "@/lib/weather-labels";
import type { WeatherCondition, WeatherInsight, WeatherRow } from "@/types/weather";

function avg(nums: number[]): number {
  if (!nums.length) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function pctDiff(a: number, b: number): number {
  if (b === 0) return 0;
  return Math.round(((a - b) / b) * 100);
}

const HOT: WeatherCondition[] = ["extreme_heat", "humid"];
const MILD: WeatherCondition[] = ["sunny", "cloudy"];

export function generateWeatherInsights(
  rows: WeatherRow[],
  memoryRatings?: Map<string, number>,
): WeatherInsight[] {
  if (!rows.length) {
    return [
      {
        id: "empty",
        message: "Log weather for your concerts to unlock personalized insights.",
        severity: "neutral",
        metricKey: "empty",
      },
    ];
  }

  const insights: WeatherInsight[] = [];
  const globalFun = avg(rows.map((r) => r.concert.fun_rating));
  const globalComfort = avg(rows.map((r) => r.weather.comfort_level));

  const byCondition = new Map<WeatherCondition, WeatherRow[]>();
  for (const row of rows) {
    const c = row.weather.weather_condition;
    const list = byCondition.get(c) ?? [];
    list.push(row);
    byCondition.set(c, list);
  }

  let bestCond: WeatherCondition | null = null;
  let bestAvg = -1;
  let worstCond: WeatherCondition | null = null;
  let worstAvg = 11;
  for (const [cond, list] of byCondition) {
    if (list.length < 2) continue;
    const a = avg(list.map((r) => r.concert.fun_rating));
    if (a > bestAvg) {
      bestAvg = a;
      bestCond = cond;
    }
    if (a < worstAvg) {
      worstAvg = a;
      worstCond = cond;
    }
  }

  if (bestCond && bestAvg > globalFun) {
    const diff = pctDiff(bestAvg, globalFun);
    insights.push({
      id: "fun-by-condition",
      message: `You rate concerts ${diff}% higher during ${CONDITION_LABELS[bestCond].toLowerCase()} weather.`,
      severity: "positive",
      metricKey: "fun_by_condition",
    });
  }

  const rainy = rows.filter((r) => r.weather.weather_condition === "rainy");
  if (rainy.length >= 1) {
    const memScores = rainy
      .map((r) => memoryRatings?.get(r.concert.id))
      .filter((n): n is number => n != null);
    if (memScores.length >= 1) {
      const rainMemAvg = avg(memScores);
      insights.push({
        id: "rain-memory",
        message: `Rainy concerts average ${rainMemAvg.toFixed(1)}/10 on your memory scores across ${rainy.length} show${rainy.length > 1 ? "s" : ""}.`,
        severity: "positive",
        metricKey: "rain_memory",
      });
    } else {
      insights.push({
        id: "rain-count",
        message: `You've logged ${rainy.length} rainy concert${rainy.length > 1 ? "s" : ""} — add memories to compare mood over time.`,
        severity: "neutral",
        metricKey: "rain_count",
      });
    }
  }

  const hotRows = rows.filter((r) => HOT.includes(r.weather.weather_condition));
  if (hotRows.length >= 2) {
    const hotComfort = avg(hotRows.map((r) => r.weather.comfort_level));
    if (hotComfort < globalComfort) {
      insights.push({
        id: "hot-comfort",
        message: `Hot weather lowers your comfort ratings (avg ${hotComfort.toFixed(1)} vs ${globalComfort.toFixed(1)} overall).`,
        severity: "negative",
        metricKey: "hot_comfort",
      });
    }
  }

  const outdoorMild = rows.filter(
    (r) =>
      r.weather.indoor_or_outdoor === "outdoor" &&
      MILD.includes(r.weather.weather_condition) &&
      r.weather.temperature != null &&
      r.weather.temperature >= 55 &&
      r.weather.temperature <= 80,
  );
  if (outdoorMild.length >= 2) {
    const mildFun = avg(outdoorMild.map((r) => r.concert.fun_rating));
    insights.push({
      id: "outdoor-mild",
      message: `Outdoor concerts in mild weather receive your best reviews (avg fun ${mildFun.toFixed(1)}/10).`,
      severity: "positive",
      metricKey: "outdoor_mild",
    });
  }

  if (worstCond && worstAvg < globalFun && worstCond !== bestCond) {
    insights.push({
      id: "worst-condition",
      message: `${CONDITION_LABELS[worstCond]} shows trend lower for you (avg fun ${worstAvg.toFixed(1)}/10).`,
      severity: "negative",
      metricKey: "worst_condition",
    });
  }

  const coolRows = rows.filter((r) => r.weather.weather_condition === "cold");
  if (coolRows.length >= 2) {
    const coolFun = avg(coolRows.map((r) => r.concert.fun_rating));
    const diff = pctDiff(coolFun, globalFun);
    if (diff > 0) {
      insights.push({
        id: "cool-fun",
        message: `You rate concerts ${diff}% higher during cool weather.`,
        severity: "positive",
        metricKey: "cool_fun",
      });
    }
  }

  if (!insights.length) {
    insights.push({
      id: "keep-logging",
      message: "Keep logging weather to unlock deeper comparisons across your shows.",
      severity: "neutral",
      metricKey: "keep_logging",
    });
  }

  return insights.slice(0, 6);
}
