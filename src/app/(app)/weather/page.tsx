import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { WeatherAmbient } from "@/components/weather/WeatherAmbient";
import { WeatherCharts } from "@/components/weather/WeatherCharts";
import { WeatherDashboardStats } from "@/components/weather/WeatherDashboardStats";
import { WeatherExtras } from "@/components/weather/WeatherExtras";
import { WeatherInsights } from "@/components/weather/WeatherInsights";
import { WeatherNav } from "@/components/weather/WeatherNav";
import { buildWeatherMetrics } from "@/lib/weather-analytics";
import { generateWeatherInsights } from "@/lib/weather-insights";
import { getUserWeatherRows } from "@/lib/weather";

export default async function WeatherPage() {
  const rows = await getUserWeatherRows();
  const metrics = buildWeatherMetrics(rows);
  const insights = generateWeatherInsights(rows);

  return (
    <div className="page-sections">
      <PageHeader
        title="Weather Experience"
        description="See how sky and temperature shape your concert memories, mood, and ratings."
      />
      <WeatherNav />

      {rows.length === 0 ? (
        <div className="app-card card">
          <div className="card-body items-center py-14 text-center">
            <p className="max-w-md text-base-content/80">
              No weather logged yet. Add conditions to your concerts to unlock
              charts and insights.
            </p>
            <Link href="/weather/log" className="btn btn-primary btn-sm mt-4">
              Log weather
            </Link>
          </div>
        </div>
      ) : (
        <WeatherAmbient condition={metrics.dominantCondition}>
          <div className="page-sections">
            <WeatherDashboardStats metrics={metrics} />
            <WeatherInsights insights={insights} />
            <WeatherCharts metrics={metrics} />
            <WeatherExtras
              rows={rows}
              metrics={metrics}
              topInsight={insights[0]?.message}
            />
          </div>
        </WeatherAmbient>
      )}
    </div>
  );
}
