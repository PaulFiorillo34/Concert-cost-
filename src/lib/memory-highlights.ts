import type { HighlightWinner, MemoryTimelineItem } from "@/types/memory";

export function computeHighlights(
  items: MemoryTimelineItem[],
): HighlightWinner[] {
  if (!items.length) {
    return [
      { key: "best", title: "Best concert ever", description: "No memories yet", item: null },
      { key: "loudest", title: "Loudest crowd", description: "No memories yet", item: null },
      { key: "emotional", title: "Most emotional", description: "No memories yet", item: null },
      { key: "venue", title: "Favorite venue", description: "No memories yet", item: null },
      { key: "artist", title: "Most seen artist", description: "No memories yet", item: null },
    ];
  }

  const best = [...items].sort((a, b) => {
    if (b.overall_memory_rating !== a.overall_memory_rating) {
      return b.overall_memory_rating - a.overall_memory_rating;
    }
    return b.crowd_energy_rating - a.crowd_energy_rating;
  })[0];

  const loudest = [...items].sort(
    (a, b) => b.crowd_energy_rating - a.crowd_energy_rating,
  )[0];

  const emotional = [...items].sort((a, b) => {
    const aScore =
      a.overall_memory_rating + (a.journal_entry?.length ?? 0) / 100;
    const bScore =
      b.overall_memory_rating + (b.journal_entry?.length ?? 0) / 100;
    return bScore - aScore;
  })[0];

  const venueMap = new Map<
    string,
    { total: number; count: number; sample: MemoryTimelineItem }
  >();
  for (const item of items) {
    const key = item.concert.venue;
    const cur = venueMap.get(key) ?? {
      total: 0,
      count: 0,
      sample: item,
    };
    cur.total += item.overall_memory_rating;
    cur.count += 1;
    venueMap.set(key, cur);
  }
  let favoriteVenue: MemoryTimelineItem | null = null;
  let bestVenueAvg = -1;
  for (const [, v] of venueMap) {
    const avg = v.total / v.count;
    if (avg > bestVenueAvg) {
      bestVenueAvg = avg;
      favoriteVenue = v.sample;
    }
  }

  const artistCounts = new Map<string, { count: number; sample: MemoryTimelineItem }>();
  for (const item of items) {
    const key = item.concert.artist;
    const cur = artistCounts.get(key) ?? { count: 0, sample: item };
    cur.count += 1;
    artistCounts.set(key, cur);
  }
  let topArtist: MemoryTimelineItem | null = null;
  let topCount = 0;
  for (const [, v] of artistCounts) {
    if (v.count > topCount) {
      topCount = v.count;
      topArtist = v.sample;
    }
  }

  return [
    {
      key: "best",
      title: "Best concert ever",
      description: `${best.concert.artist} — rated ${best.overall_memory_rating}/10`,
      item: best,
    },
    {
      key: "loudest",
      title: "Loudest crowd",
      description: `${loudest.concert.venue} — energy ${loudest.crowd_energy_rating}/10`,
      item: loudest,
    },
    {
      key: "emotional",
      title: "Most emotional",
      description: `${emotional.title} at ${emotional.concert.venue}`,
      item: emotional,
    },
    {
      key: "venue",
      title: "Favorite venue",
      description: favoriteVenue
        ? `${favoriteVenue.concert.venue} (${bestVenueAvg.toFixed(1)} avg rating)`
        : "—",
      item: favoriteVenue,
    },
    {
      key: "artist",
      title: "Most seen artist",
      description: topArtist
        ? `${topArtist.concert.artist} (${topCount} memories)`
        : "—",
      item: topArtist,
    },
  ];
}

export function memoriesOnThisDay(items: MemoryTimelineItem[]): MemoryTimelineItem[] {
  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  return items.filter((item) => {
    const [y, m, d] = item.concert.concert_date.split("-").map(Number);
    return m === month && d === day;
  });
}
