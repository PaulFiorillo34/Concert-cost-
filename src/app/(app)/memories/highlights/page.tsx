import { MemoryHighlights } from "@/components/memories/MemoryHighlights";
import { MemoryNav } from "@/components/memories/MemoryNav";
import { PageHeader } from "@/components/PageHeader";
import { getMemoryTimeline } from "@/lib/memories";
import { computeHighlights } from "@/lib/memory-highlights";

export default async function MemoryHighlightsPage() {
  const items = await getMemoryTimeline();
  const highlights = computeHighlights(items);

  return (
    <div className="page-sections">
      <PageHeader
        title="Memory highlights"
        description="Your standout shows based on ratings and how often you went."
      />
      <MemoryNav />
      <MemoryHighlights highlights={highlights} />
    </div>
  );
}
