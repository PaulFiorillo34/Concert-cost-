import { Suspense } from "react";
import { MemoryFilters } from "@/components/memories/MemoryFilters";
import { filterTimelineItems } from "@/lib/memory-filters";
import { MemoryNav } from "@/components/memories/MemoryNav";
import { MemoryTimeline } from "@/components/memories/MemoryTimeline";
import { OnThisDayBanner } from "@/components/memories/MemoryExtras";
import { PageHeader } from "@/components/PageHeader";
import { getMemoryTimeline } from "@/lib/memories";
import { memoriesOnThisDay } from "@/lib/memory-highlights";
import Link from "next/link";

type SearchParams = Promise<{
  artist?: string;
  venue?: string;
  year?: string;
  rating?: string;
  tag?: string;
}>;

export default async function MemoriesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const allItems = await getMemoryTimeline();
  const filtered = filterTimelineItems(allItems, params);
  const onThisDay = memoriesOnThisDay(allItems);

  return (
    <div className="page-sections">
      <PageHeader
        title="Concert Memories"
        description="Your personal archive of shows, stories, and snapshots."
        action={
          <Link href="/memories/add" className="btn btn-primary btn-sm focus-ring">
            Add memory
          </Link>
        }
      />
      <MemoryNav />
      <OnThisDayBanner items={onThisDay} />
      <Suspense fallback={<div className="skeleton h-24 w-full" />}>
        <MemoryFilters items={allItems} />
      </Suspense>
      {allItems.length === 0 ? (
        <div className="app-card card">
          <div className="card-body items-center py-14 text-center">
            <p className="max-w-md text-base-content/80">
              No concerts logged yet. Add your first concert to start seeing your
              dashboard — then come back to capture the memory.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Link href="/add" className="btn btn-outline btn-sm">
                Add concert
              </Link>
              <Link href="/memories/add" className="btn btn-primary btn-sm">
                Add memory
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <MemoryTimeline items={filtered} />
      )}
    </div>
  );
}
