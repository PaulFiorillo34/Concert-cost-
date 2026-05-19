import {
  buildJourneyMetrics,
  metricsForAchievements,
} from "@/lib/journey-analytics";
import { evaluateAchievementUnlocks } from "@/lib/journey-achievements";
import type {
  AchievementDefinition,
  JourneyMapPin,
  JourneyMetrics,
} from "@/types/journey";
import type { SupabaseClient } from "@supabase/supabase-js";

export async function upsertTravelStatsServer(
  supabase: SupabaseClient,
  userId: string,
  pins: JourneyMapPin[],
): Promise<JourneyMetrics> {
  const metrics = buildJourneyMetrics(pins);
  await supabase.from("travel_stats").upsert({
    user_id: userId,
    metrics,
    computed_at: new Date().toISOString(),
  });
  return metrics;
}

export async function syncAchievementsServer(
  supabase: SupabaseClient,
  userId: string,
  pins: JourneyMapPin[],
  defs: AchievementDefinition[],
  existingIds: Set<string>,
): Promise<string[]> {
  const metrics = buildJourneyMetrics(pins);
  const ctx = metricsForAchievements(pins, metrics);
  const newly = evaluateAchievementUnlocks(defs, ctx, existingIds);
  for (const achievement_id of newly) {
    await supabase.from("user_achievements").insert({
      user_id: userId,
      achievement_id,
    });
  }
  return newly;
}
