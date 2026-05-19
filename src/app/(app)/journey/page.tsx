import { PageHeader } from "@/components/PageHeader";
import { JourneyBackfillButton } from "@/components/journey/JourneyBackfillButton";
import { JourneyExtras } from "@/components/journey/JourneyExtras";
import { JourneyFilters } from "@/components/journey/JourneyFilters";
import { JourneyMap } from "@/components/journey/JourneyMap";
import { JourneyNav } from "@/components/journey/JourneyNav";
import { JourneyStatsCards } from "@/components/journey/JourneyStatsCards";
import { buildJourneyMetrics } from "@/lib/journey-analytics";
import { filterJourneyPins } from "@/lib/journey-filters";
import {
  getAchievementDefinitions,
  getJourneyPins,
  getUserAchievements,
} from "@/lib/journey";
import { createClient } from "@/lib/supabase/server";
import {
  syncAchievementsServer,
  upsertTravelStatsServer,
} from "@/lib/journey-server";

export default async function JourneyPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const allPins = await getJourneyPins();
  const filtered = filterJourneyPins(allPins, {
    artist: params.artist,
    year: params.year,
    genre: params.genre,
    minCost: params.minCost,
    maxCost: params.maxCost,
    minFun: params.minFun,
    maxFun: params.maxFun,
    weather: params.weather,
    exposure: params.exposure,
    showBucket: params.showBucket,
  });

  const metrics = buildJourneyMetrics(allPins);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user && allPins.length) {
    const defs = await getAchievementDefinitions();
    const existing = await getUserAchievements();
    const existingIds = new Set(existing.map((e) => e.achievement_id));
    await syncAchievementsServer(
      supabase,
      user.id,
      allPins,
      defs,
      existingIds,
    );
    await upsertTravelStatsServer(supabase, user.id, allPins);
  }

  const highlight =
    params.highlight ??
    (params.concertId
      ? allPins.find((p) => p.concertId === params.concertId)?.id
      : null);

  return (
    <div className="page-sections">
      <PageHeader
        title="Concert Journey Map"
        description="Every show on the map — routes, miles, and the places that shaped your live music story."
        action={<JourneyBackfillButton />}
      />
      <JourneyNav />

      <div className="grid gap-4 lg:grid-cols-[minmax(200px,240px)_1fr]">
        <JourneyFilters pins={allPins} />
        <JourneyMap pins={filtered} highlightId={highlight ?? null} />
      </div>

      {allPins.length > 0 && (
        <>
          <JourneyStatsCards metrics={metrics} />
          <JourneyExtras pins={allPins} metrics={metrics} />
        </>
      )}

      {allPins.length === 0 && (
        <div className="app-card card">
          <div className="card-body py-10 text-center text-base-content/70">
            <p>
              Add concerts, then click &quot;Geocode all concerts&quot; to place
              them on the map.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
