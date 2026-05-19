import { nominatimProvider } from "./nominatim";
import type { GeocodeProvider } from "./types";

export function getGeocodeProvider(): GeocodeProvider {
  const id = process.env.GEOCODE_PROVIDER ?? "nominatim";
  if (id === "nominatim") return nominatimProvider;
  return nominatimProvider;
}

export type { GeocodeRequest, GeocodeResult } from "./types";
