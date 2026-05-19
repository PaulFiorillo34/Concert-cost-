import { createClient } from "@/lib/supabase/server";
import type {
  ConcertMemory,
  MediaUpload,
  MemoryTag,
  MemoryTimelineItem,
} from "@/types/memory";
import type { Concert } from "@/types/concert";
import type { ConcertWeather } from "@/types/weather";

const STORAGE_BUCKET = "concert-media";

async function signCoverUrl(
  supabase: Awaited<ReturnType<typeof createClient>>,
  media: MediaUpload[],
): Promise<string | null> {
  const photo = media.find((m) => m.media_type === "photo") ?? media[0];
  if (!photo) return null;
  const { data } = await supabase.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(photo.storage_path, 3600);
  return data?.signedUrl ?? null;
}

export async function getMemoryTimeline(): Promise<MemoryTimelineItem[]> {
  const supabase = await createClient();

  const { data: memories, error } = await supabase
    .from("concert_memories")
    .select(
      `
      *,
      concerts (
        id,
        concert_name,
        artist,
        venue,
        city,
        state,
        concert_date,
        fun_rating
      )
    `,
    )
    .order("created_at", { ascending: false });

  if (error || !memories?.length) return [];

  const memoryIds = memories.map((m) => m.id);
  const concertIds = [
    ...new Set(
      memories
        .map((m) => (m.concerts as Concert | null)?.id)
        .filter((id): id is string => !!id),
    ),
  ];

  const [{ data: allTags }, { data: links }, { data: allMedia }, { data: allWeather }] =
    await Promise.all([
      supabase.from("memory_tags").select("*"),
      supabase
        .from("memory_tag_links")
        .select("memory_id, tag_id")
        .in("memory_id", memoryIds),
      supabase.from("media_uploads").select("*").in("memory_id", memoryIds),
      concertIds.length
        ? supabase
            .from("concert_weather")
            .select("*")
            .in("concert_id", concertIds)
        : Promise.resolve({ data: [] }),
    ]);

  const weatherByConcert = new Map(
    (allWeather ?? []).map((w) => [w.concert_id, w as ConcertWeather]),
  );

  const tagMap = new Map((allTags ?? []).map((t) => [t.id, t as MemoryTag]));

  const items: MemoryTimelineItem[] = [];

  for (const row of memories) {
    const concertRow = row.concerts as Concert | null;
    if (!concertRow) continue;

    const memoryTags: MemoryTag[] = (links ?? [])
      .filter((l) => l.memory_id === row.id)
      .map((l) => tagMap.get(l.tag_id))
      .filter((t): t is MemoryTag => !!t);

    const media = (allMedia ?? []).filter(
      (m) => m.memory_id === row.id,
    ) as MediaUpload[];

    const coverUrl = await signCoverUrl(supabase, media);

    items.push({
      ...(row as ConcertMemory),
      concert: {
        id: concertRow.id,
        concert_name: concertRow.concert_name,
        artist: concertRow.artist,
        venue: concertRow.venue,
        city: concertRow.city,
        state: concertRow.state,
        concert_date: concertRow.concert_date,
        fun_rating: concertRow.fun_rating,
        weather: weatherByConcert.get(concertRow.id) ?? null,
      },
      tags: memoryTags,
      media,
      coverUrl,
    });
  }

  items.sort((a, b) => {
    const dateCmp =
      new Date(b.concert.concert_date).getTime() -
      new Date(a.concert.concert_date).getTime();
    if (dateCmp !== 0) return dateCmp;
    return (
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  });

  return items;
}

export async function getMemoryById(
  id: string,
): Promise<MemoryTimelineItem | null> {
  const supabase = await createClient();

  const { data: row, error } = await supabase
    .from("concert_memories")
    .select(
      `
      *,
      concerts (
        id,
        concert_name,
        artist,
        venue,
        city,
        state,
        concert_date,
        fun_rating
      )
    `,
    )
    .eq("id", id)
    .single();

  if (error || !row) return null;

  const concertRow = row.concerts as Concert | null;
  if (!concertRow) return null;

  const [{ data: links }, { data: allMedia }, { data: weatherRow }] =
    await Promise.all([
      supabase.from("memory_tag_links").select("tag_id").eq("memory_id", id),
      supabase.from("media_uploads").select("*").eq("memory_id", id),
      supabase
        .from("concert_weather")
        .select("*")
        .eq("concert_id", row.concert_id)
        .maybeSingle(),
    ]);

  const tagIds = (links ?? []).map((l) => l.tag_id);
  const { data: tags } = tagIds.length
    ? await supabase.from("memory_tags").select("*").in("id", tagIds)
    : { data: [] };

  const media = (allMedia ?? []) as MediaUpload[];
  const coverUrl = await signCoverUrl(supabase, media);

  return {
    ...(row as ConcertMemory),
    concert: {
      id: concertRow.id,
      concert_name: concertRow.concert_name,
      artist: concertRow.artist,
      venue: concertRow.venue,
      city: concertRow.city,
      state: concertRow.state,
      concert_date: concertRow.concert_date,
      fun_rating: concertRow.fun_rating,
      weather: (weatherRow as ConcertWeather | null) ?? null,
    },
    tags: (tags ?? []) as MemoryTag[],
    media,
    coverUrl,
  };
}

export async function getMediaSignedUrls(
  media: MediaUpload[],
): Promise<Record<string, string>> {
  const supabase = await createClient();
  const out: Record<string, string> = {};
  for (const m of media) {
    const { data } = await supabase.storage
      .from(STORAGE_BUCKET)
      .createSignedUrl(m.storage_path, 3600);
    if (data?.signedUrl) out[m.id] = data.signedUrl;
  }
  return out;
}
