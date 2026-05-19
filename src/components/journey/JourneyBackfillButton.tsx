"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { MapPin } from "lucide-react";

export function JourneyBackfillButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function backfill() {
    setLoading(true);
    try {
      const res = await fetch("/api/geocode/backfill", { method: "POST" });
      const data = await res.json();
      toast.success(`Geocoded ${data.geocoded ?? 0} concerts`, {
        description:
          data.failed > 0
            ? `${data.failed} could not be located — check city/state spelling.`
            : undefined,
      });
      router.refresh();
    } catch {
      toast.error("Backfill failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      className={`btn btn-outline btn-sm gap-2 ${loading ? "loading" : ""}`}
      onClick={backfill}
      disabled={loading}
    >
      <MapPin className="h-4 w-4" aria-hidden />
      Geocode all concerts
    </button>
  );
}
