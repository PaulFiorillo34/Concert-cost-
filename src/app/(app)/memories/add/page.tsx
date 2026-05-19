import { MemoryForm } from "@/components/memories/MemoryForm";
import { MemoryNav } from "@/components/memories/MemoryNav";
import { PageHeader } from "@/components/PageHeader";
import { getUserConcerts } from "@/lib/concerts";

type SearchParams = Promise<{ concertId?: string }>;

export default async function AddMemoryPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { concertId } = await searchParams;
  const concerts = await getUserConcerts();

  return (
    <div className="page-sections">
      <PageHeader
        title="Add memory"
        description="Capture the story behind a concert you attended."
      />
      <MemoryNav />
      <MemoryForm concerts={concerts} defaultConcertId={concertId} />
    </div>
  );
}
