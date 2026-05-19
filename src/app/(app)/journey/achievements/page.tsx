import { PageHeader } from "@/components/PageHeader";
import { JourneyAchievements } from "@/components/journey/JourneyAchievements";
import { JourneyNav } from "@/components/journey/JourneyNav";
import {
  getAchievementDefinitions,
  getUserAchievements,
} from "@/lib/journey";

export default async function JourneyAchievementsPage() {
  const [definitions, unlocked] = await Promise.all([
    getAchievementDefinitions(),
    getUserAchievements(),
  ]);

  return (
    <div className="page-sections">
      <PageHeader
        title="Achievements"
        description="Milestones from your concert travels."
      />
      <JourneyNav />
      <JourneyAchievements definitions={definitions} unlocked={unlocked} />
    </div>
  );
}
