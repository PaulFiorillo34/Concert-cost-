import type {
  ConcertWeatherInsert,
  OverallWeatherEffect,
  VenueExposure,
  WeatherCondition,
  WeatherDataSource,
} from "@/types/weather";
import type { ImpactValues } from "@/components/weather/WeatherImpactSliders";

export type WeatherFormState = {
  temperature: string;
  temperature_unit: "F" | "C";
  weather_condition: WeatherCondition;
  indoor_or_outdoor: VenueExposure;
  weather_severity_rating: number;
  overall_weather_effect: OverallWeatherEffect;
  weather_notes: string;
} & ImpactValues;

export const defaultWeatherFormState: WeatherFormState = {
  temperature: "",
  temperature_unit: "F",
  weather_condition: "sunny",
  indoor_or_outdoor: "outdoor",
  weather_severity_rating: 5,
  comfort_level: 7,
  crowd_energy_impact: 7,
  mood_impact: 7,
  sound_quality_impact: 7,
  overall_weather_effect: "no_effect",
  weather_notes: "",
};

export function weatherFormToInsert(
  concertId: string,
  form: WeatherFormState,
  options?: {
    data_source?: WeatherDataSource;
    api_provider?: string | null;
    api_location_query?: string | null;
    api_fetched_at?: string | null;
    api_raw?: Record<string, unknown> | null;
    is_manual_override?: boolean;
  },
): ConcertWeatherInsert {
  const temp = form.temperature.trim()
    ? parseFloat(form.temperature)
    : null;

  return {
    concert_id: concertId,
    temperature: temp,
    temperature_unit: form.temperature_unit,
    weather_condition: form.weather_condition,
    indoor_or_outdoor: form.indoor_or_outdoor,
    weather_severity_rating: form.weather_severity_rating,
    comfort_level: form.comfort_level,
    crowd_energy_impact: form.crowd_energy_impact,
    mood_impact: form.mood_impact,
    sound_quality_impact: form.sound_quality_impact,
    overall_weather_effect: form.overall_weather_effect,
    weather_notes: form.weather_notes.trim() || null,
    data_source: options?.data_source ?? "manual",
    api_provider: options?.api_provider ?? null,
    api_location_query: options?.api_location_query ?? null,
    api_fetched_at: options?.api_fetched_at ?? null,
    api_raw: options?.api_raw ?? null,
    is_manual_override: options?.is_manual_override ?? true,
  };
}

export function hasWeatherData(form: WeatherFormState): boolean {
  return (
    form.temperature.trim() !== "" ||
    form.weather_notes.trim() !== "" ||
    form.weather_condition !== "sunny" ||
    form.overall_weather_effect !== "no_effect"
  );
}
