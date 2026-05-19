import { PageHeader } from "@/components/PageHeader";
import { WeatherLogList } from "@/components/weather/WeatherLogList";
import { WeatherNav } from "@/components/weather/WeatherNav";
import { WeatherLogFilter } from "@/components/weather/WeatherLogFilter";
import { getUserConcertsWithWeather } from "@/lib/concerts";

export default async function WeatherLogPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const params = await searchParams;
  const filter =
    params.filter === "needs" || params.filter === "logged"
      ? params.filter
      : "all";
  const concerts = await getUserConcertsWithWeather();

  return (
    <div className="page-sections">
      <PageHeader
        title="Log weather"
        description="Attach conditions and impact ratings to any concert."
      />
      <WeatherNav />
      <WeatherLogFilter current={filter} />
      <WeatherLogList concerts={concerts} filter={filter} />
    </div>
  );
}
