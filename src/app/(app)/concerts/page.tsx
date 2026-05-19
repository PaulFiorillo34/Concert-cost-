import Link from "next/link";
import { ConcertCard } from "@/components/ConcertCard";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { getUserConcertsWithWeather } from "@/lib/concerts";

export default async function MyConcertsPage() {
  const concerts = await getUserConcertsWithWeather();

  return (
    <div className="page-sections">
      <PageHeader
        title="My Concerts"
        description="Every show you have logged, newest first."
        action={
          concerts.length > 0 ? (
            <Link href="/add" className="btn btn-primary btn-sm focus-ring">
              Add concert
            </Link>
          ) : undefined
        }
      />

      {concerts.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {concerts.map((concert, index) => (
            <ConcertCard
              key={concert.id}
              concert={concert}
              weather={concert.weather}
              index={index}
            />
          ))}
        </div>
      )}
    </div>
  );
}
