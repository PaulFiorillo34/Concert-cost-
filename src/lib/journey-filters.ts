import type { JourneyFilterParams, JourneyMapPin } from "@/types/journey";

export function filterJourneyPins(
  pins: JourneyMapPin[],
  params: JourneyFilterParams,
): JourneyMapPin[] {
  return pins.filter((pin) => {
    if (pin.kind === "bucket" && params.showBucket === "0") return false;
    if (pin.kind === "bucket") return true;

    if (params.artist && pin.artist !== params.artist) return false;
    if (params.year && pin.date) {
      const y = new Date(pin.date).getFullYear().toString();
      if (y !== params.year) return false;
    }
    if (params.genre && pin.genre !== params.genre) return false;

    if (params.minCost) {
      const min = parseFloat(params.minCost);
      if (!Number.isNaN(min) && pin.totalCost < min) return false;
    }
    if (params.maxCost) {
      const max = parseFloat(params.maxCost);
      if (!Number.isNaN(max) && pin.totalCost > max) return false;
    }
    if (params.minFun) {
      const min = parseInt(params.minFun, 10);
      if (pin.funRating == null || pin.funRating < min) return false;
    }
    if (params.maxFun) {
      const max = parseInt(params.maxFun, 10);
      if (pin.funRating == null || pin.funRating > max) return false;
    }
    if (
      params.weather &&
      pin.weather?.weather_condition !== params.weather
    ) {
      return false;
    }
    if (
      params.exposure &&
      pin.weather?.indoor_or_outdoor !== params.exposure
    ) {
      return false;
    }
    return true;
  });
}

export function journeyFilterOptions(pins: JourneyMapPin[]) {
  const concerts = pins.filter((p) => p.kind === "concert");
  const artists = [...new Set(concerts.map((p) => p.artist))].sort();
  const years = [
    ...new Set(
      concerts
        .filter((p) => p.date)
        .map((p) => new Date(p.date!).getFullYear().toString()),
    ),
  ].sort((a, b) => Number(b) - Number(a));
  const genres = [
    ...new Set(concerts.map((p) => p.genre).filter(Boolean) as string[]),
  ].sort();
  const weatherConditions = [
    ...new Set(
      concerts
        .map((p) => p.weather?.weather_condition)
        .filter(Boolean) as string[],
    ),
  ];
  return { artists, years, genres, weatherConditions };
}
