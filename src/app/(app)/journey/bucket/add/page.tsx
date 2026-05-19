import { PageHeader } from "@/components/PageHeader";
import { JourneyBucketForm } from "@/components/journey/JourneyBucketForm";
import { JourneyNav } from "@/components/journey/JourneyNav";

export default function JourneyBucketAddPage() {
  return (
    <div className="page-sections">
      <PageHeader title="Add bucket item" description="Pin a place you want to visit." />
      <JourneyNav />
      <JourneyBucketForm />
    </div>
  );
}
