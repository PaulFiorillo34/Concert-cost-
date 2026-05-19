import { createClient } from "@/lib/supabase/server";
import type { Concert } from "@/types/concert";
import type { ConcertWithWeather } from "@/types/weather";
import type { ConcertWeather } from "@/types/weather";

export async function getUserConcerts(): Promise<Concert[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("concerts")
    .select("*")
    .order("concert_date", { ascending: false });

  if (error) {
    console.error("Failed to load concerts:", error.message);
    return [];
  }

  return (data ?? []) as Concert[];
}

export async function getUserConcertsWithWeather(): Promise<ConcertWithWeather[]> {
  const supabase = await createClient();
  const { data: concerts, error } = await supabase
    .from("concerts")
    .select("*")
    .order("concert_date", { ascending: false });

  if (error || !concerts?.length) return [];

  const { data: weatherRows } = await supabase.from("concert_weather").select("*");

  const weatherByConcert = new Map(
    (weatherRows ?? []).map((w) => [w.concert_id, w as ConcertWeather]),
  );

  return (concerts as Concert[]).map((c) => ({
    ...c,
    weather: weatherByConcert.get(c.id) ?? null,
  }));
}
