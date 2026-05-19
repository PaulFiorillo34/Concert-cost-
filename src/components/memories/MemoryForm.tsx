"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { friendlyMemoryError } from "@/lib/auth-messages";
import type { Concert } from "@/types/concert";
import type { ConcertMemory, MemoryTag } from "@/types/memory";

type MemoryFormProps = {
  concerts: Concert[];
  initial?: ConcertMemory & { tags?: MemoryTag[] };
  defaultConcertId?: string;
};

export function MemoryForm({
  concerts,
  initial,
  defaultConcertId,
}: MemoryFormProps) {
  const router = useRouter();
  const isEdit = !!initial;

  const [concertId, setConcertId] = useState(
    initial?.concert_id ?? defaultConcertId ?? "",
  );
  const [title, setTitle] = useState(initial?.title ?? "");
  const [journalEntry, setJournalEntry] = useState(initial?.journal_entry ?? "");
  const [bestMoment, setBestMoment] = useState(initial?.best_moment ?? "");
  const [favoriteSong, setFavoriteSong] = useState(initial?.favorite_song ?? "");
  const [crowdEnergy, setCrowdEnergy] = useState(
    initial?.crowd_energy_rating ?? 7,
  );
  const [overallRating, setOverallRating] = useState(
    initial?.overall_memory_rating ?? 8,
  );
  const [whoWith, setWhoWith] = useState(initial?.who_i_went_with ?? "");
  const [wouldAttendAgain, setWouldAttendAgain] = useState(
    initial?.would_attend_again ?? true,
  );
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>(
    initial?.tags?.map((t) => t.name) ?? [],
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function addTag() {
    const name = tagInput.trim();
    if (!name || tags.includes(name)) return;
    setTags([...tags, name]);
    setTagInput("");
  }

  async function syncTags(memoryId: string, userId: string) {
    const supabase = createClient();
    await supabase.from("memory_tag_links").delete().eq("memory_id", memoryId);

    for (const name of tags) {
      const { data: existing } = await supabase
        .from("memory_tags")
        .select("id")
        .eq("user_id", userId)
        .eq("name", name)
        .maybeSingle();

      let tagId = existing?.id;
      if (!tagId) {
        const { data: created, error: tagErr } = await supabase
          .from("memory_tags")
          .insert({ name })
          .select("id")
          .single();
        if (tagErr || !created) continue;
        tagId = created.id;
      }

      await supabase
        .from("memory_tag_links")
        .insert({ memory_id: memoryId, tag_id: tagId });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!concertId) {
      setError("Please select a concert.");
      return;
    }
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setError("You need to be logged in.");
      setLoading(false);
      return;
    }

    const payload = {
      concert_id: concertId,
      title: title.trim(),
      journal_entry: journalEntry.trim(),
      best_moment: bestMoment.trim() || null,
      favorite_song: favoriteSong.trim() || null,
      crowd_energy_rating: crowdEnergy,
      overall_memory_rating: overallRating,
      who_i_went_with: whoWith.trim() || null,
      would_attend_again: wouldAttendAgain,
      updated_at: new Date().toISOString(),
    };

    if (isEdit && initial) {
      const { error: updateErr } = await supabase
        .from("concert_memories")
        .update(payload)
        .eq("id", initial.id);
      if (updateErr) {
        setError(friendlyMemoryError(updateErr.message));
        setLoading(false);
        return;
      }
      await syncTags(initial.id, user.id);
      toast.success("Memory updated!");
      router.push(`/memories/${initial.id}`);
      router.refresh();
    } else {
      const { data: created, error: insertErr } = await supabase
        .from("concert_memories")
        .insert(payload)
        .select("id")
        .single();
      if (insertErr || !created) {
        setError(friendlyMemoryError(insertErr?.message ?? "Save failed"));
        setLoading(false);
        return;
      }
      await syncTags(created.id, user.id);
      toast.success("Memory saved! Add photos on the next screen.");
      router.push(`/memories/${created.id}`);
      router.refresh();
    }
    setLoading(false);
  }

  if (!concerts.length) {
    return (
      <div className="alert alert-warning">
        <span>
          Log a concert first under Add Concert, then come back to write a
          memory.
        </span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="page-sections">
      {error && (
        <div role="alert" className="alert alert-error">
          <span>{error}</span>
        </div>
      )}

      <section className="app-card card glass-panel">
        <div className="card-body gap-4">
          <h2 className="text-section-title">Link to a concert</h2>
          <select
            className="select select-bordered w-full focus-ring"
            value={concertId}
            onChange={(e) => setConcertId(e.target.value)}
            required
            disabled={loading || isEdit}
          >
            <option value="">Choose a concert…</option>
            {concerts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.artist} — {c.venue} ({c.concert_date})
              </option>
            ))}
          </select>
          {isEdit && (
            <p className="text-muted text-xs">Concert cannot be changed when editing.</p>
          )}

          <div className="form-row sm:col-span-2">
            <label className="text-sm font-medium">Memory title</label>
            <input
              className="input input-bordered input-md w-full focus-ring"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g. Best night of the summer"
              disabled={loading}
            />
          </div>

          <div className="form-row sm:col-span-2">
            <label className="text-sm font-medium">Journal entry</label>
            <textarea
              className="textarea textarea-bordered min-h-32 w-full focus-ring"
              value={journalEntry}
              onChange={(e) => setJournalEntry(e.target.value)}
              required
              placeholder="What made this show special?"
              disabled={loading}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Best moment" value={bestMoment} onChange={setBestMoment} disabled={loading} />
            <Field label="Favorite song" value={favoriteSong} onChange={setFavoriteSong} disabled={loading} />
            <Field label="Who I went with" value={whoWith} onChange={setWhoWith} disabled={loading} />
          </div>

          <label className="label cursor-pointer justify-start gap-3">
            <input
              type="checkbox"
              className="checkbox checkbox-primary"
              checked={wouldAttendAgain}
              onChange={(e) => setWouldAttendAgain(e.target.checked)}
              disabled={loading}
            />
            <span className="label-text">I would attend again</span>
          </label>
        </div>
      </section>

      <section className="app-card card glass-panel">
        <div className="card-body gap-4">
          <h2 className="text-section-title">Ratings</h2>
          <RatingSlider label="Crowd energy" value={crowdEnergy} onChange={setCrowdEnergy} low="Mellow" high="Electric" disabled={loading} />
          <RatingSlider label="Overall memory" value={overallRating} onChange={setOverallRating} low="Forgettable" high="Unforgettable" disabled={loading} />
        </div>
      </section>

      <section className="app-card card glass-panel">
        <div className="card-body gap-4">
          <h2 className="text-section-title">Tags</h2>
          <div className="flex flex-wrap gap-2">
            {tags.map((t) => (
              <span key={t} className="badge badge-primary gap-1">
                {t}
                <button
                  type="button"
                  className="btn btn-ghost btn-xs"
                  onClick={() => setTags(tags.filter((x) => x !== t))}
                  aria-label={`Remove tag ${t}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              className="input input-bordered input-md flex-1 focus-ring"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="Add a tag…"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addTag();
                }
              }}
              disabled={loading}
            />
            <button type="button" className="btn btn-outline" onClick={addTag} disabled={loading}>
              Add
            </button>
          </div>
        </div>
      </section>

      <button
        type="submit"
        className={`btn btn-primary btn-lg w-full focus-ring ${loading ? "loading" : ""}`}
        disabled={loading}
      >
        {loading ? "Saving…" : isEdit ? "Update memory" : "Save memory"}
      </button>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="form-row">
      <label className="text-sm font-medium">{label}</label>
      <input
        className="input input-bordered input-md w-full focus-ring"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
      />
    </div>
  );
}

function RatingSlider({
  label,
  value,
  onChange,
  low,
  high,
  disabled,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  low: string;
  high: string;
  disabled?: boolean;
}) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="font-bold text-primary">{value}/10</span>
      </div>
      <input
        type="range"
        min={1}
        max={10}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range range-primary w-full"
        disabled={disabled}
      />
      <div className="text-muted flex justify-between text-xs">
        <span>{low}</span>
        <span>{high}</span>
      </div>
    </div>
  );
}
