"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import type { MemoryTimelineItem } from "@/types/memory";

export function MemoryFilters({ items }: { items: MemoryTimelineItem[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const artist = searchParams.get("artist") ?? "";
  const venue = searchParams.get("venue") ?? "";
  const year = searchParams.get("year") ?? "";
  const minRating = searchParams.get("rating") ?? "";
  const tag = searchParams.get("tag") ?? "";

  const artists = useMemo(
    () => [...new Set(items.map((i) => i.concert.artist))].sort(),
    [items],
  );
  const venues = useMemo(
    () => [...new Set(items.map((i) => i.concert.venue))].sort(),
    [items],
  );
  const years = useMemo(
    () =>
      [
        ...new Set(
          items.map((i) => i.concert.concert_date.slice(0, 4)),
        ),
      ].sort((a, b) => b.localeCompare(a)),
    [items],
  );
  const allTags = useMemo(
    () => [...new Set(items.flatMap((i) => i.tags.map((t) => t.name)))].sort(),
    [items],
  );

  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    const qs = params.toString();
    router.replace(qs ? `/memories?${qs}` : "/memories", { scroll: false });
  }

  return (
    <div className="glass-panel mb-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
      <FilterSelect
        label="Artist"
        value={artist}
        onChange={(v) => update("artist", v)}
        options={[{ value: "", label: "All artists" }, ...artists.map((a) => ({ value: a, label: a }))]}
      />
      <FilterSelect
        label="Venue"
        value={venue}
        onChange={(v) => update("venue", v)}
        options={[{ value: "", label: "All venues" }, ...venues.map((v) => ({ value: v, label: v }))]}
      />
      <FilterSelect
        label="Year"
        value={year}
        onChange={(v) => update("year", v)}
        options={[{ value: "", label: "All years" }, ...years.map((y) => ({ value: y, label: y }))]}
      />
      <FilterSelect
        label="Min rating"
        value={minRating}
        onChange={(v) => update("rating", v)}
        options={[
          { value: "", label: "Any rating" },
          ...[5, 6, 7, 8, 9, 10].map((n) => ({
            value: String(n),
            label: `${n}+ stars`,
          })),
        ]}
      />
      <FilterSelect
        label="Tag"
        value={tag}
        onChange={(v) => update("tag", v)}
        options={[{ value: "", label: "All tags" }, ...allTags.map((t) => ({ value: t, label: t }))]}
      />
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="form-control w-full">
      <span className="label-text text-muted text-xs">{label}</span>
      <select
        className="select select-bordered select-sm w-full focus-ring"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o.value || "all"} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
