import type {
  OverallWeatherEffect,
  VenueExposure,
  WeatherCondition,
} from "@/types/weather";
import {
  Cloud,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Droplets,
  Snowflake,
  Sun,
  Thermometer,
  Wind,
  type LucideIcon,
} from "lucide-react";

export const WEATHER_CONDITIONS: WeatherCondition[] = [
  "sunny",
  "rainy",
  "thunderstorm",
  "snow",
  "humid",
  "windy",
  "cloudy",
  "extreme_heat",
  "cold",
];

export const CONDITION_LABELS: Record<WeatherCondition, string> = {
  sunny: "Sunny",
  rainy: "Rainy",
  thunderstorm: "Thunderstorm",
  snow: "Snow",
  humid: "Humid",
  windy: "Windy",
  cloudy: "Cloudy",
  extreme_heat: "Extreme Heat",
  cold: "Cold",
};

export const CONDITION_ICONS: Record<WeatherCondition, LucideIcon> = {
  sunny: Sun,
  rainy: CloudRain,
  thunderstorm: CloudLightning,
  snow: Snowflake,
  humid: Droplets,
  windy: Wind,
  cloudy: Cloud,
  extreme_heat: Thermometer,
  cold: CloudSnow,
};

export const EXPOSURE_LABELS: Record<VenueExposure, string> = {
  indoor: "Indoor",
  outdoor: "Outdoor",
  mixed: "Mixed",
};

export const EFFECT_LABELS: Record<OverallWeatherEffect, string> = {
  improved: "Improved Experience",
  no_effect: "No Effect",
  slightly_hurt: "Slightly Hurt Experience",
  ruined: "Ruined Experience",
};

export const EFFECT_SHORT: Record<OverallWeatherEffect, string> = {
  improved: "Improved",
  no_effect: "No effect",
  slightly_hurt: "Slightly hurt",
  ruined: "Ruined",
};

export const CONDITION_AMBIENT_CLASS: Record<WeatherCondition, string> = {
  sunny: "weather-ambient-sun",
  rainy: "weather-ambient-rain",
  thunderstorm: "weather-ambient-rain",
  snow: "weather-ambient-snow",
  humid: "weather-ambient-sun",
  windy: "weather-ambient-wind",
  cloudy: "weather-ambient-cloud",
  extreme_heat: "weather-ambient-sun",
  cold: "weather-ambient-snow",
};

export function formatTemperature(
  temp: number | null,
  unit: "F" | "C" = "F",
): string {
  if (temp == null) return "—";
  return `${Math.round(temp)}°${unit}`;
}

export function dominantConditionFromCounts(
  counts: { condition: WeatherCondition; count: number }[],
): WeatherCondition | null {
  if (!counts.length) return null;
  return [...counts].sort((a, b) => b.count - a.count)[0]?.condition ?? null;
}
