import type { WeatherCondition } from "@/types/weather";
import type { WeatherLookupRequest, WeatherLookupResult, WeatherProvider } from "./types";

function mapCondition(id: number): WeatherCondition {
  if (id >= 200 && id < 300) return "thunderstorm";
  if (id >= 300 && id < 600) return "rainy";
  if (id >= 600 && id < 700) return "snow";
  if (id === 800) return "sunny";
  if (id > 800) return "cloudy";
  return "cloudy";
}

export const openWeatherProvider: WeatherProvider = {
  id: "openweather",
  async lookup(req: WeatherLookupRequest): Promise<WeatherLookupResult | null> {
    const apiKey = process.env.OPENWEATHER_API_KEY;
    if (!apiKey) return null;

    const geoUrl = new URL("https://api.openweathermap.org/geo/1.0/direct");
    geoUrl.searchParams.set("q", `${req.city},${req.state},US`);
    geoUrl.searchParams.set("limit", "1");
    geoUrl.searchParams.set("appid", apiKey);

    const geoRes = await fetch(geoUrl.toString());
    if (!geoRes.ok) return null;
    const geo = (await geoRes.json()) as { lat: number; lon: number }[];
    if (!geo[0]) return null;

    const ts = Math.floor(new Date(req.date + "T12:00:00").getTime() / 1000);
    const histUrl = new URL(
      "https://api.openweathermap.org/data/3.0/onecall/day_summary",
    );
    histUrl.searchParams.set("lat", String(geo[0].lat));
    histUrl.searchParams.set("lon", String(geo[0].lon));
    histUrl.searchParams.set("date", req.date);
    histUrl.searchParams.set("appid", apiKey);

    const histRes = await fetch(histUrl.toString());
    if (!histRes.ok) return null;
    const hist = (await histRes.json()) as {
      temperature?: { afternoon?: number };
      weather?: { id?: number }[];
    };

    const tempC = hist.temperature?.afternoon ?? 20;
    const tempF = Math.round((tempC * 9) / 5 + 32);
    const wId = hist.weather?.[0]?.id ?? 800;
    const condition = mapCondition(wId);

    let severity = 5;
    if (condition === "extreme_heat" || condition === "thunderstorm") severity = 8;
    else if (condition === "rainy" || condition === "snow") severity = 6;

    return {
      temperature: tempF,
      temperatureUnit: "F",
      condition,
      severitySuggestion: severity,
      source: "openweather",
      raw: hist as Record<string, unknown>,
    };
  },
};
