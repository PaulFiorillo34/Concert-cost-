import type { WeatherCondition } from "@/types/weather";

export type WeatherLookupRequest = {
  date: string;
  city: string;
  state: string;
};

export type WeatherLookupResult = {
  temperature: number;
  temperatureUnit: "F" | "C";
  condition: WeatherCondition;
  severitySuggestion: number;
  source: string;
  raw: Record<string, unknown>;
};

export type WeatherProviderId = "openweather" | "weatherapi" | "visualcrossing";

export interface WeatherProvider {
  id: WeatherProviderId;
  lookup(req: WeatherLookupRequest): Promise<WeatherLookupResult | null>;
}
