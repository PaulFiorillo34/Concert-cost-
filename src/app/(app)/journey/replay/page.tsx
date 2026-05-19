import { PageHeader } from "@/components/PageHeader";
import { JourneyNav } from "@/components/journey/JourneyNav";
import { JourneyReplay } from "@/components/journey/JourneyReplay";
import { getJourneyPins } from "@/lib/journey";

export default async function JourneyReplayPage() {
  const pins = await getJourneyPins();

  return (
    <div className="page-sections">
      <PageHeader
        title="Journey replay"
        description="Watch your concerts unfold in chronological order."
      />
      <JourneyNav />
      <JourneyReplay pins={pins} />
    </div>
  );
}
