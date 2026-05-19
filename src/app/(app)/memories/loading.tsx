import { MemoryNav } from "@/components/memories/MemoryNav";

export default function MemoriesLoading() {
  return (
    <div className="page-sections">
      <div className="skeleton h-8 w-56" />
      <div className="skeleton h-4 w-80" />
      <MemoryNav />
      <div className="skeleton h-24 w-full rounded-2xl" />
      <div className="grid gap-8">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="skeleton mx-auto h-80 w-full max-w-md rounded-sm" />
        ))}
      </div>
    </div>
  );
}
