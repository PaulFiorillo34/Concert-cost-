import Link from "next/link";
import {
  CONDITION_ICONS,
  EFFECT_SHORT,
  formatTemperature,
} from "@/lib/weather-labels";
import type { ConcertWeather } from "@/types/weather";
import { CloudSun } from "lucide-react";

export function WeatherBadge({
  weather,
  concertId,
  compact = false,
}: {
  weather: ConcertWeather | null | undefined;
  concertId: string;
  compact?: boolean;
}) {
  if (!weather) {
    return (
      <Link
        href={`/weather/${concertId}`}
        className="badge badge-ghost badge-sm gap-1 hover:badge-primary"
      >
        <CloudSun className="h-3 w-3" aria-hidden />
        Log weather
      </Link>
    );
  }

  const Icon = CONDITION_ICONS[weather.weather_condition];

  return (
    <Link
      href={`/weather/${concertId}`}
      className={`badge badge-outline gap-1 hover:badge-primary ${compact ? "badge-sm" : ""}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden />
      <span>{formatTemperature(weather.temperature, weather.temperature_unit)}</span>
      {!compact && (
        <span className="opacity-70">
          · {EFFECT_SHORT[weather.overall_weather_effect]}
        </span>
      )}
    </Link>
  );
}
