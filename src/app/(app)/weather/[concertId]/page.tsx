import { notFound } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { WeatherForm } from "@/components/weather/WeatherForm";
import { getConcertById, getConcertWeather } from "@/lib/weather";

export default async function WeatherConcertPage({
  params,
}: {
  params: Promise<{ concertId: string }>;
}) {
  const { concertId } = await params;
  const [concert, weather] = await Promise.all([
    getConcertById(concertId),
    getConcertWeather(concertId),
  ]);

  if (!concert) notFound();

  return (
    <div className="page-sections">
      <PageHeader
        title={weather ? "Edit weather" : "Log weather"}
        description="Capture conditions and how they shaped your experience."
      />
      <WeatherForm concert={concert} initial={weather} />
    </div>
  );
}
