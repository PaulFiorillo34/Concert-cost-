import { buildWeatherMetrics } from "@/lib/weather-analytics";
import { generateWeatherInsights } from "@/lib/weather-insights";
import type { WeatherRow } from "@/types/weather";
import type { SupabaseClient } from "@supabase/supabase-js";

export async function upsertWeatherAnalyticsCacheClient(
  supabase: SupabaseClient,
  userId: string,
  rows: WeatherRow[],
): Promise<void> {
  const metrics = buildWeatherMetrics(rows);
  const insights = generateWeatherInsights(rows);
  await supabase.from("weather_analytics").upsert({
    user_id: userId,
    metrics,
    insights,
    computed_at: new Date().toISOString(),
  });
}
