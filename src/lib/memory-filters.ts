import type { MemoryTimelineItem } from "@/types/memory";

export type MemoryFilterParams = {
  artist?: string;
  venue?: string;
  year?: string;
  rating?: string;
  tag?: string;
};

export function filterTimelineItems(
  items: MemoryTimelineItem[],
  params: MemoryFilterParams,
): MemoryTimelineItem[] {
  return items.filter((item) => {
    if (params.artist && item.concert.artist !== params.artist) return false;
    if (params.venue && item.concert.venue !== params.venue) return false;
    if (params.year && !item.concert.concert_date.startsWith(params.year))
      return false;
    if (
      params.rating &&
      item.overall_memory_rating < Number(params.rating)
    )
      return false;
    if (params.tag && !item.tags.some((t) => t.name === params.tag)) return false;
    return true;
  });
}
