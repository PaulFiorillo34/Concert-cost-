"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { friendlyDbError } from "@/lib/auth-messages";
import type { BucketItemType, BucketListItem } from "@/types/journey";

const TYPES: { value: BucketItemType; label: string }[] = [
  { value: "dream_venue", label: "Dream venue" },
  { value: "future_concert", label: "Future concert" },
  { value: "wishlist_pin", label: "Wishlist pin" },
];

export function JourneyBucketForm({ initial }: { initial?: BucketListItem }) {
  const router = useRouter();
  const isEdit = !!initial;
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    item_type: initial?.item_type ?? ("dream_venue" as BucketItemType),
    title: initial?.title ?? "",
    artist: initial?.artist ?? "",
    venue: initial?.venue ?? "",
    city: initial?.city ?? "",
    state: initial?.state ?? "",
    country: initial?.country ?? "US",
    target_date: initial?.target_date ?? "",
    notes: initial?.notes ?? "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      toast.error("Log in required");
      setLoading(false);
      return;
    }

    let lat: number | null = initial?.latitude ?? null;
    let lng: number | null = initial?.longitude ?? null;

    const geoRes = await fetch("/api/geocode", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        venue: form.venue || form.title,
        city: form.city,
        state: form.state,
        country: form.country,
      }),
    });
    const geo = await geoRes.json();
    if (geo.latitude != null) {
      lat = geo.latitude;
      lng = geo.longitude;
    }

    const payload = {
      item_type: form.item_type,
      title: form.title.trim(),
      artist: form.artist.trim() || null,
      venue: form.venue.trim() || null,
      city: form.city.trim(),
      state: form.state.trim(),
      country: form.country.trim() || "US",
      latitude: lat,
      longitude: lng,
      target_date: form.target_date || null,
      notes: form.notes.trim() || null,
    };

    const { error } = isEdit
      ? await supabase
          .from("bucket_list_locations")
          .update(payload)
          .eq("id", initial!.id)
      : await supabase.from("bucket_list_locations").insert(payload);

    setLoading(false);
    if (error) {
      toast.error(friendlyDbError(error.message));
      return;
    }
    toast.success(isEdit ? "Updated" : "Added to bucket list");
    router.push("/journey/bucket");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="app-card card">
      <div className="card-body gap-3">
        <select
          className="select select-bordered w-full"
          value={form.item_type}
          onChange={(e) =>
            setForm((f) => ({
              ...f,
              item_type: e.target.value as BucketItemType,
            }))
          }
        >
          {TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        <input
          className="input input-bordered w-full"
          placeholder="Title"
          required
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
        />
        <input
          className="input input-bordered w-full"
          placeholder="Artist (optional)"
          value={form.artist}
          onChange={(e) => setForm((f) => ({ ...f, artist: e.target.value }))}
        />
        <input
          className="input input-bordered w-full"
          placeholder="Venue (optional)"
          value={form.venue}
          onChange={(e) => setForm((f) => ({ ...f, venue: e.target.value }))}
        />
        <div className="grid gap-2 sm:grid-cols-2">
          <input
            className="input input-bordered"
            placeholder="City"
            required
            value={form.city}
            onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
          />
          <input
            className="input input-bordered"
            placeholder="State"
            required
            value={form.state}
            onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
          />
        </div>
        <input
          type="date"
          className="input input-bordered w-full"
          value={form.target_date}
          onChange={(e) =>
            setForm((f) => ({ ...f, target_date: e.target.value }))
          }
        />
        <textarea
          className="textarea textarea-bordered w-full"
          placeholder="Notes"
          value={form.notes}
          onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
        />
        <button
          type="submit"
          className={`btn btn-primary ${loading ? "loading" : ""}`}
          disabled={loading}
        >
          {isEdit ? "Save" : "Add to bucket list"}
        </button>
      </div>
    </form>
  );
}
