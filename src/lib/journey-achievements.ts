import type { AchievementDefinition, JourneyMetrics } from "@/types/journey";

type AchievementContext = JourneyMetrics & {
  maxLegMiles: number;
  maxStatesInYear: number;
  hasFestival: boolean;
};

export function evaluateAchievementUnlocks(
  defs: AchievementDefinition[],
  ctx: AchievementContext,
  alreadyUnlocked: Set<string>,
): string[] {
  const newly: string[] = [];

  for (const def of defs) {
    if (alreadyUnlocked.has(def.id)) continue;
    let unlock = false;
    switch (def.id) {
      case "first_road_trip":
        unlock = ctx.maxLegMiles >= 100;
        break;
      case "miles_1000":
        unlock = ctx.totalMiles >= 1000;
        break;
      case "cities_10":
        unlock = ctx.citiesVisited >= 10;
        break;
      case "states_5":
        unlock = ctx.statesVisited >= 5;
        break;
      case "festival_explorer":
        unlock = ctx.hasFestival;
        break;
      case "multi_state_tour":
        unlock = ctx.maxStatesInYear >= 3;
        break;
      default:
        break;
    }
    if (unlock) newly.push(def.id);
  }
  return newly;
}
