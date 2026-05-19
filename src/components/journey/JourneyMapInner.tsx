"use client";

import { useEffect, useMemo } from "react";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import Link from "next/link";
import {
  formatCurrency,
  formatDate,
} from "@/lib/concert-calculations";
import { routePolyline } from "@/lib/journey-routes";
import {
  CONDITION_ICONS,
  EFFECT_SHORT,
  formatTemperature,
} from "@/lib/weather-labels";
import type { JourneyMapPin } from "@/types/journey";
import "leaflet/dist/leaflet.css";

function FitBounds({ pins }: { pins: JourneyMapPin[] }) {
  const map = useMap();
  useEffect(() => {
    if (!pins.length) return;
    const bounds = L.latLngBounds(pins.map((p) => [p.latitude, p.longitude]));
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 10 });
  }, [map, pins]);
  return null;
}

function FlyToPin({
  pin,
  index,
}: {
  pin: JourneyMapPin | null;
  index: number | null;
}) {
  const map = useMap();
  useEffect(() => {
    if (!pin || index == null) return;
    map.flyTo([pin.latitude, pin.longitude], 8, { duration: 1.2 });
  }, [map, pin, index]);
  return null;
}

function pinIcon(pin: JourneyMapPin, active: boolean) {
  const isBucket = pin.kind === "bucket";
  const color = isBucket
    ? pin.isCompleted
      ? "oklch(var(--su))"
      : "oklch(var(--a))"
    : "oklch(var(--p))";
  const size = active ? 20 : 14;
  return L.divIcon({
    className: "",
    html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${color};box-shadow:0 0 ${active ? 16 : 8}px ${color};border:2px solid white;"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function JourneyPopupContent({ pin }: { pin: JourneyMapPin }) {
  const WeatherIcon = pin.weather
    ? CONDITION_ICONS[pin.weather.weather_condition]
    : null;

  return (
    <div className="min-w-[200px] max-w-[260px] space-y-2 text-sm text-base-content">
      <p className="font-bold">{pin.label}</p>
      <p className="text-base-content/80">{pin.artist}</p>
      <p className="text-xs text-base-content/60">
        {pin.venue} · {pin.city}, {pin.state}
      </p>
      {pin.date && (
        <p className="text-xs">{formatDate(pin.date)}</p>
      )}
      {pin.kind === "concert" && (
        <>
          <p>
            {formatCurrency(pin.totalCost)} · Fun {pin.funRating}/10
          </p>
          {pin.weather && WeatherIcon && (
            <p className="flex items-center gap-1 text-xs">
              <WeatherIcon className="h-3.5 w-3.5" />
              {formatTemperature(
                pin.weather.temperature,
                pin.weather.temperature_unit,
              )}{" "}
              · {EFFECT_SHORT[pin.weather.overall_weather_effect]}
            </p>
          )}
          {pin.photoUrl && (
            <img
              src={pin.photoUrl}
              alt=""
              className="mt-1 max-h-24 w-full rounded object-cover"
            />
          )}
          {pin.concertId && (
            <Link
              href={`/weather/${pin.concertId}`}
              className="link link-primary text-xs"
            >
              Weather log
            </Link>
          )}
        </>
      )}
      {pin.kind === "bucket" && (
        <p className="badge badge-outline badge-sm">Bucket list</p>
      )}
    </div>
  );
}

export function JourneyMapInner({
  pins,
  highlightId,
  replayIndex,
}: {
  pins: JourneyMapPin[];
  highlightId?: string | null;
  replayIndex?: number | null;
}) {
  const concertPins = pins.filter((p) => p.kind === "concert");
  const line = useMemo(() => routePolyline(concertPins), [concertPins]);
  const center: [number, number] =
    pins[0] != null
      ? [pins[0].latitude, pins[0].longitude]
      : [39.8283, -98.5795];

  const replayPin =
    replayIndex != null && replayIndex >= 0
      ? concertPins[replayIndex] ?? null
      : null;

  if (!pins.length) {
    return (
      <div className="journey-map-shell flex h-[min(60vh,520px)] items-center justify-center">
        <p className="text-base-content/70 text-sm">
          No map pins yet. Add concerts or run geocode backfill.
        </p>
      </div>
    );
  }

  return (
    <div className="journey-map-shell h-[min(60vh,520px)] w-full overflow-hidden rounded-2xl">
      <MapContainer
        center={center}
        zoom={4}
        className="h-full w-full"
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; CARTO'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        <FitBounds pins={pins} />
        {replayPin && (
          <FlyToPin pin={replayPin} index={replayIndex ?? null} />
        )}
        {line.length > 1 && (
          <Polyline
            positions={line}
            pathOptions={{
              color: "oklch(0.7 0.15 250)",
              weight: 3,
              opacity: 0.85,
              dashArray: "8 8",
            }}
          />
        )}
        {pins.map((pin) => {
          const active =
            pin.id === highlightId ||
            (replayPin != null && pin.id === replayPin.id);
          return (
            <Marker
              key={`${pin.kind}-${pin.id}`}
              position={[pin.latitude, pin.longitude]}
              icon={pinIcon(pin, active)}
            >
              <Popup>
                <JourneyPopupContent pin={pin} />
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
