import { notFound } from "next/navigation";
import { MemoryDetail } from "@/components/memories/MemoryDetail";
import { MemoryNav } from "@/components/memories/MemoryNav";
import { getUserConcerts } from "@/lib/concerts";
import { getMemoryById } from "@/lib/memories";

export default async function MemoryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [item, concerts] = await Promise.all([
    getMemoryById(id),
    getUserConcerts(),
  ]);

  if (!item) notFound();

  return (
    <div>
      <MemoryNav />
      <MemoryDetail item={item} concerts={concerts} />
    </div>
  );
}
