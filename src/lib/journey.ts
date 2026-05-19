import { createClient } from "@/lib/supabase/server";
import { totalCost } from "@/lib/concert-calculations";
import type { Concert } from "@/types/concert";
import type {
  AchievementDefinition,
  BucketListItem,
  ConcertLocation,
  JourneyMapPin,
  UserAchievement,
} from "@/types/journey";
import type { ConcertWeather } from "@/types/weather";

const STORAGE_BUCKET = "concert-media";

export async function getConcertLocations(): Promise<ConcertLocation[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("concert_locations").select("*");
  return (data ?? []) as ConcertLocation[];
}

export async function getBucketList(): Promise<BucketListItem[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("bucket_list_locations")
    .select("*")
    .order("created_at", { ascending: false });
  return (data ?? []) as BucketListItem[];
}

export async function getAchievementDefinitions(): Promise<
  AchievementDefinition[]
> {
  const supabase = await createClient();
  const { data } = await supabase.from("achievement_definitions").select("*");
  return (data ?? []) as AchievementDefinition[];
}

export async function getUserAchievements(): Promise<UserAchievement[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("user_achievements").select("*");
  return (data ?? []) as UserAchievement[];
}

export async function getJourneyPins(): Promise<JourneyMapPin[]> {
  const supabase = await createClient();

  const { data: concerts } = await supabase
    .from("concerts")
    .select("*")
    .order("concert_date", { ascending: true });

  if (!concerts?.length) {
    const bucket = await getBucketList();
    return bucketPinsOnly(bucket);
  }

  const concertIds = concerts.map((c) => c.id);

  const [{ data: locations }, { data: weatherRows }, { data: memories }] =
    await Promise.all([
      supabase.from("concert_locations").select("*").in("concert_id", concertIds),
      supabase.from("concert_weather").select("*").in("concert_id", concertIds),
      supabase
        .from("concert_memories")
        .select("id, concert_id")
        .in("concert_id", concertIds),
    ]);

  const locByConcert = new Map(
    (locations ?? []).map((l) => [l.concert_id, l as ConcertLocation]),
  );
  const weatherByConcert = new Map(
    (weatherRows ?? []).map((w) => [w.concert_id, w as ConcertWeather]),
  );

  const memoryIds = (memories ?? []).map((m) => m.id);
  const memoryByConcert = new Map<string, string>();
  for (const m of memories ?? []) {
    if (!memoryByConcert.has(m.concert_id)) {
      memoryByConcert.set(m.concert_id, m.id);
    }
  }

  const photoPathByConcert = new Map<string, string>();
  if (memoryIds.length) {
    const { data: media } = await supabase
      .from("media_uploads")
      .select("memory_id, storage_path, concert_id")
      .in("memory_id", memoryIds)
      .eq("media_type", "photo");
    for (const m of memories ?? []) {
      const photo = (media ?? []).find((x) => x.memory_id === m.id);
      if (photo && !photoPathByConcert.has(m.concert_id)) {
        photoPathByConcert.set(m.concert_id, photo.storage_path);
      }
    }
  }

  const photoUrls: Record<string, string> = {};
  for (const [concertId, path] of photoPathByConcert) {
    const { data } = await supabase.storage
      .from(STORAGE_BUCKET)
      .createSignedUrl(path, 3600);
    if (data?.signedUrl) photoUrls[concertId] = data.signedUrl;
  }

  const pins: JourneyMapPin[] = [];

  for (const row of concerts as Concert[]) {
    const loc = locByConcert.get(row.id);
    if (!loc || loc.geocode_status === "failed") continue;

    pins.push({
      kind: "concert",
      id: loc.id,
      concertId: row.id,
      latitude: loc.latitude,
      longitude: loc.longitude,
      label: row.concert_name,
      artist: row.artist,
      venue: row.venue,
      city: row.city,
      state: row.state,
      country: row.country ?? "US",
      date: row.concert_date,
      totalCost: totalCost(row),
      funRating: row.fun_rating,
      genre: row.genre ?? null,
      weather: weatherByConcert.get(row.id) ?? null,
      photoUrl: photoUrls[row.id] ?? null,
      concert: row,
    });
  }

  const bucket = await getBucketList();
  pins.push(...bucketPinsOnly(bucket));

  return pins;
}

function bucketPinsOnly(bucket: BucketListItem[]): JourneyMapPin[] {
  return bucket
    .filter((b) => b.latitude != null && b.longitude != null)
    .map((b) => ({
      kind: "bucket" as const,
      id: b.id,
      latitude: b.latitude!,
      longitude: b.longitude!,
      label: b.title,
      artist: b.artist ?? b.title,
      venue: b.venue ?? "",
      city: b.city,
      state: b.state,
      country: b.country,
      date: b.target_date,
      totalCost: 0,
      funRating: null,
      genre: null,
      weather: null,
      photoUrl: null,
      bucketType: b.item_type,
      isCompleted: b.is_completed,
    }));
}

export async function insertConcertLocation(
  concertId: string,
  result: {
    latitude: number;
    longitude: number;
    formattedAddress: string;
    placeId: string | null;
    country: string;
    source: string;
  },
): Promise<void> {
  const supabase = await createClient();
  await supabase.from("concert_locations").upsert(
    {
      concert_id: concertId,
      latitude: result.latitude,
      longitude: result.longitude,
      formatted_address: result.formattedAddress,
      country: result.country,
      geocode_source: result.source,
      geocode_place_id: result.placeId,
      geocode_status: "ok",
      geocoded_at: new Date().toISOString(),
    },
    { onConflict: "concert_id" },
  );
}
