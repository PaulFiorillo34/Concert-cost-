import { openWeatherProvider } from "./openweather";
import { visualCrossingProvider } from "./visualcrossing";
import { weatherApiProvider } from "./weatherapi";
import type { WeatherProvider, WeatherProviderId } from "./types";

const providers: Record<WeatherProviderId, WeatherProvider> = {
  openweather: openWeatherProvider,
  weatherapi: weatherApiProvider,
  visualcrossing: visualCrossingProvider,
};

export function getActiveProvider(): WeatherProvider | null {
  const id = (process.env.WEATHER_PROVIDER ?? "openweather") as WeatherProviderId;
  const provider = providers[id];
  if (!provider) return null;
  return provider;
}

export type { WeatherLookupRequest, WeatherLookupResult } from "./types";
