"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/concert-calculations";
import { MediaUploader } from "@/components/memories/MediaUploader";
import {
  MemoryActionBar,
  SpotifyPlaceholder,
} from "@/components/memories/MemoryExtras";
import { MemoryForm } from "@/components/memories/MemoryForm";
import { WeatherBadge } from "@/components/weather/WeatherBadge";
import type { Concert } from "@/types/concert";
import type { MemoryTimelineItem } from "@/types/memory";

export function MemoryDetail({
  item,
  concerts,
}: {
  item: MemoryTimelineItem;
  concerts: Concert[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (
      !confirm(
        "Delete this memory and all its photos? This cannot be undone.",
      )
    ) {
      return;
    }
    setDeleting(true);
    const supabase = createClient();

    for (const m of item.media) {
      await supabase.storage.from("concert-media").remove([m.storage_path]);
    }

    const { error } = await supabase
      .from("concert_memories")
      .delete()
      .eq("id", item.id);

    setDeleting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Memory deleted");
    router.push("/memories");
    router.refresh();
  }

  if (editing) {
    return (
      <div className="page-sections">
        <button
          type="button"
          className="btn btn-ghost btn-sm w-fit"
          onClick={() => setEditing(false)}
        >
          Cancel edit
        </button>
        <MemoryForm
          concerts={concerts}
          initial={{ ...item, tags: item.tags }}
        />
      </div>
    );
  }

  return (
    <div className="page-sections">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-outline btn-sm gap-2"
          onClick={() => setEditing(true)}
        >
          <Pencil className="h-4 w-4" aria-hidden />
          Edit
        </button>
        <button
          type="button"
          className={`btn btn-error btn-outline btn-sm gap-2 ${deleting ? "loading" : ""}`}
          onClick={handleDelete}
          disabled={deleting}
        >
          <Trash2 className="h-4 w-4" aria-hidden />
          Delete
        </button>
        <Link href="/concerts" className="btn btn-ghost btn-sm">
          View cost data
        </Link>
      </div>

      <article className="polaroid mx-auto max-w-lg">
        {item.coverUrl && (
          <img
            src={item.coverUrl}
            alt=""
            className="aspect-[4/3] w-full object-cover"
          />
        )}
        <div className="space-y-3 p-5">
          <h1 className="text-page-title">{item.title}</h1>
          <p className="font-medium">{item.concert.artist}</p>
          <p className="text-muted text-sm">
            {item.concert.venue} · {item.concert.city},{" "}
            {item.concert.state} · {formatDate(item.concert.concert_date)}
          </p>
          <div className="flex flex-wrap gap-2">
            <span className="badge badge-primary">
              Overall {item.overall_memory_rating}/10
            </span>
            <span className="badge badge-outline">
              Crowd {item.crowd_energy_rating}/10
            </span>
            {item.would_attend_again && (
              <span className="badge badge-success badge-outline">
                Would go again
              </span>
            )}
            {item.concert.id && (
              <WeatherBadge
                weather={item.concert.weather}
                concertId={item.concert.id}
              />
            )}
          </div>
          {item.who_i_went_with && (
            <p className="text-sm">
              <span className="font-medium">With:</span> {item.who_i_went_with}
            </p>
          )}
          <p className="whitespace-pre-wrap text-base-content/80">
            {item.journal_entry}
          </p>
          {item.best_moment && (
            <p className="text-sm">
              <span className="font-medium">Best moment:</span>{" "}
              {item.best_moment}
            </p>
          )}
          {item.favorite_song && (
            <p className="text-sm">
              <span className="font-medium">Favorite song:</span>{" "}
              {item.favorite_song}
            </p>
          )}
          {item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {item.tags.map((t) => (
                <span key={t.id} className="badge badge-ghost">
                  {t.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </article>

      <MemoryActionBar title={item.title} excerpt={item.journal_entry} />
      <SpotifyPlaceholder />
      <MediaUploader
        memoryId={item.id}
        concertId={item.concert_id}
        initialMedia={item.media}
      />
    </div>
  );
}
