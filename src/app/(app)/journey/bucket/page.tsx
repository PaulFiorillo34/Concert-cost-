import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { JourneyBucketList } from "@/components/journey/JourneyBucketList";
import { JourneyNav } from "@/components/journey/JourneyNav";
import { getBucketList } from "@/lib/journey";

export default async function JourneyBucketPage() {
  const items = await getBucketList();

  return (
    <div className="page-sections">
      <PageHeader
        title="Bucket list"
        description="Dream venues, future shows, and wishlist pins on your map."
        action={
          <Link href="/journey/bucket/add" className="btn btn-primary btn-sm">
            Add item
          </Link>
        }
      />
      <JourneyNav />
      <JourneyBucketList items={items} />
    </div>
  );
}
