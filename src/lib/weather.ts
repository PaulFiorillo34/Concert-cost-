import { createClient } from "@/lib/supabase/server";
import { buildWeatherMetrics } from "@/lib/weather-analytics";
import { generateWeatherInsights } from "@/lib/weather-insights";
import type { Concert } from "@/types/concert";
import type {
  ConcertWeather,
  ConcertWithWeather,
  WeatherMetrics,
  WeatherRow,
} from "@/types/weather";

export async function getUserWeatherRows(): Promise<WeatherRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("concert_weather")
    .select(
      `
      *,
      concerts (*)
    `,
    )
    .order("created_at", { ascending: false });

  if (error || !data?.length) return [];

  const rows: WeatherRow[] = [];
  for (const row of data) {
    const concert = row.concerts as Concert | null;
    if (!concert) continue;
    const { concerts: _c, ...weather } = row;
    rows.push({
      concert,
      weather: weather as ConcertWeather,
    });
  }
  return rows;
}

export async function getConcertWeather(
  concertId: string,
): Promise<ConcertWeather | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("concert_weather")
    .select("*")
    .eq("concert_id", concertId)
    .maybeSingle();

  if (error || !data) return null;
  return data as ConcertWeather;
}

export async function getConcertById(
  concertId: string,
): Promise<Concert | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("concerts")
    .select("*")
    .eq("id", concertId)
    .maybeSingle();

  if (error || !data) return null;
  return data as Concert;
}

export async function refreshWeatherAnalyticsCache(
  userId: string,
  rows: WeatherRow[],
  memoryRatings?: Map<string, number>,
): Promise<void> {
  const supabase = await createClient();
  const metrics = buildWeatherMetrics(rows);
  const insights = generateWeatherInsights(rows, memoryRatings);

  await supabase.from("weather_analytics").upsert({
    user_id: userId,
    metrics,
    insights,
    computed_at: new Date().toISOString(),
  });
}

export async function getCachedWeatherAnalytics(): Promise<{
  metrics: WeatherMetrics | null;
  insights: ReturnType<typeof generateWeatherInsights>;
} | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("weather_analytics")
    .select("metrics, insights")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!data) return null;
  return {
    metrics: data.metrics as WeatherMetrics,
    insights: data.insights as ReturnType<typeof generateWeatherInsights>,
  };
}
