import type { JourneyMapPin } from "@/types/journey";

const EARTH_RADIUS_MI = 3958.8;

export function haversineMiles(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_MI * Math.asin(Math.sqrt(a));
}

export function sortPinsByDate(pins: JourneyMapPin[]): JourneyMapPin[] {
  return [...pins]
    .filter((p) => p.kind === "concert" && p.date)
    .sort(
      (a, b) =>
        new Date(a.date!).getTime() - new Date(b.date!).getTime(),
    );
}

export type RouteSegment = {
  from: JourneyMapPin;
  to: JourneyMapPin;
  miles: number;
};

export function buildRouteSegments(pins: JourneyMapPin[]): RouteSegment[] {
  const ordered = sortPinsByDate(pins);
  const segments: RouteSegment[] = [];
  for (let i = 1; i < ordered.length; i++) {
    const from = ordered[i - 1]!;
    const to = ordered[i]!;
    segments.push({
      from,
      to,
      miles: haversineMiles(
        from.latitude,
        from.longitude,
        to.latitude,
        to.longitude,
      ),
    });
  }
  return segments;
}

export function routePolyline(pins: JourneyMapPin[]): [number, number][] {
  return sortPinsByDate(pins).map((p) => [p.latitude, p.longitude]);
}

export function totalRouteMiles(pins: JourneyMapPin[]): number {
  return buildRouteSegments(pins).reduce((s, seg) => s + seg.miles, 0);
}

export function longestSegmentMiles(pins: JourneyMapPin[]): number {
  const segments = buildRouteSegments(pins);
  if (!segments.length) return 0;
  return Math.max(...segments.map((s) => s.miles));
}
