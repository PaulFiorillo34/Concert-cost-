"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useTransition } from "react";
import { journeyFilterOptions } from "@/lib/journey-filters";
import type { JourneyMapPin } from "@/types/journey";
import { CONDITION_LABELS } from "@/lib/weather-labels";

function JourneyFiltersInner({ pins }: { pins: JourneyMapPin[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const { artists, years, genres, weatherConditions } = useMemo(
    () => journeyFilterOptions(pins),
    [pins],
  );

  function setParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    startTransition(() => {
      router.replace(`/journey?${params.toString()}`, { scroll: false });
    });
  }

  return (
    <aside className="journey-glass space-y-3 p-4">
      <h3 className="text-section-title text-sm">Filters</h3>
      <label className="form-control w-full">
        <span className="label-text text-xs">Artist</span>
        <select
          className="select select-bordered select-sm w-full"
          value={searchParams.get("artist") ?? ""}
          onChange={(e) => setParam("artist", e.target.value)}
        >
          <option value="">All</option>
          {artists.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </label>
      <label className="form-control w-full">
        <span className="label-text text-xs">Year</span>
        <select
          className="select select-bordered select-sm w-full"
          value={searchParams.get("year") ?? ""}
          onChange={(e) => setParam("year", e.target.value)}
        >
          <option value="">All</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </label>
      {genres.length > 0 && (
        <label className="form-control w-full">
          <span className="label-text text-xs">Genre</span>
          <select
            className="select select-bordered select-sm w-full"
            value={searchParams.get("genre") ?? ""}
            onChange={(e) => setParam("genre", e.target.value)}
          >
            <option value="">All</option>
            {genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="form-control w-full">
        <span className="label-text text-xs">Min fun</span>
        <input
          type="number"
          min={1}
          max={10}
          className="input input-bordered input-sm"
          value={searchParams.get("minFun") ?? ""}
          onChange={(e) => setParam("minFun", e.target.value)}
        />
      </label>
      <label className="form-control w-full">
        <span className="label-text text-xs">Weather</span>
        <select
          className="select select-bordered select-sm w-full"
          value={searchParams.get("weather") ?? ""}
          onChange={(e) => setParam("weather", e.target.value)}
        >
          <option value="">All</option>
          {weatherConditions.map((w) => (
            <option key={w} value={w}>
              {CONDITION_LABELS[w as keyof typeof CONDITION_LABELS]}
            </option>
          ))}
        </select>
      </label>
      <label className="form-control w-full">
        <span className="label-text text-xs">Indoor / outdoor</span>
        <select
          className="select select-bordered select-sm w-full"
          value={searchParams.get("exposure") ?? ""}
          onChange={(e) => setParam("exposure", e.target.value)}
        >
          <option value="">All</option>
          <option value="indoor">Indoor</option>
          <option value="outdoor">Outdoor</option>
          <option value="mixed">Mixed</option>
        </select>
      </label>
      <label className="label cursor-pointer justify-start gap-2">
        <input
          type="checkbox"
          className="checkbox checkbox-sm"
          checked={searchParams.get("showBucket") !== "0"}
          onChange={(e) =>
            setParam("showBucket", e.target.checked ? "" : "0")
          }
        />
        <span className="label-text text-xs">Show bucket pins</span>
      </label>
      <button
        type="button"
        className="btn btn-ghost btn-xs w-full"
        onClick={() => router.replace("/journey", { scroll: false })}
      >
        Clear filters
      </button>
    </aside>
  );
}

export function JourneyFilters({ pins }: { pins: JourneyMapPin[] }) {
  return (
    <Suspense
      fallback={
        <div className="journey-glass h-48 animate-pulse rounded-2xl" />
      }
    >
      <JourneyFiltersInner pins={pins} />
    </Suspense>
  );
}
