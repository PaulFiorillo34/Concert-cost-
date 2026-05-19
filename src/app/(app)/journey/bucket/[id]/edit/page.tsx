import { notFound } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { JourneyBucketForm } from "@/components/journey/JourneyBucketForm";
import { JourneyNav } from "@/components/journey/JourneyNav";
import { createClient } from "@/lib/supabase/server";
import type { BucketListItem } from "@/types/journey";

export default async function JourneyBucketEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("bucket_list_locations")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!data) notFound();

  return (
    <div className="page-sections">
      <PageHeader title="Edit bucket item" />
      <JourneyNav />
      <JourneyBucketForm initial={data as BucketListItem} />
    </div>
  );
}
