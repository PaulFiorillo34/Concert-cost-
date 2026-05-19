import { DashboardCharts } from "@/components/DashboardCharts";
import { DashboardStats } from "@/components/DashboardStats";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { getUserConcerts } from "@/lib/concerts";

export default async function DashboardPage() {
  const concerts = await getUserConcerts();

  return (
    <div className="page-sections">
      <PageHeader
        title="Dashboard"
        description="Your concert spending and fun at a glance."
      />

      {concerts.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <DashboardStats concerts={concerts} />
          <DashboardCharts concerts={concerts} />
        </>
      )}
    </div>
  );
}
