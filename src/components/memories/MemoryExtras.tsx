"use client";

import { toast } from "sonner";
import { Calendar, Download, Music, Share2 } from "lucide-react";
import type { MemoryTimelineItem } from "@/types/memory";

export function OnThisDayBanner({ items }: { items: MemoryTimelineItem[] }) {
  if (!items.length) return null;
  return (
    <div className="alert alert-info glass-panel mb-6 shadow-sm">
      <Calendar className="h-5 w-5 shrink-0" aria-hidden />
      <div>
        <p className="font-semibold">On this day</p>
        <p className="text-sm">
          You have {items.length} memory
          {items.length === 1 ? "" : "ies"} from a concert on today&apos;s date.
        </p>
      </div>
    </div>
  );
}

export function SpotifyPlaceholder() {
  return (
    <div className="glass-panel p-4">
      <div className="flex items-start gap-3">
        <Music className="h-6 w-6 text-primary shrink-0" aria-hidden />
        <div>
          <p className="font-semibold">Spotify setlist</p>
          <p className="text-muted text-sm">
            Connect Spotify to pull setlists automatically. Coming soon.
          </p>
          <button type="button" className="btn btn-disabled btn-sm mt-2" disabled>
            Connect Spotify
          </button>
        </div>
      </div>
    </div>
  );
}

export function MemoryActionBar({
  title,
  excerpt,
}: {
  title: string;
  excerpt: string;
}) {
  async function handleShare() {
    const text = `${title}\n\n${excerpt}`;
    if (navigator.share) {
      try {
        await navigator.share({ title, text });
        return;
      } catch {
        /* user cancelled */
      }
    }
    await navigator.clipboard.writeText(text);
    toast.success("Memory text copied to clipboard");
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className="btn btn-outline btn-sm gap-2" onClick={handleShare}>
        <Share2 className="h-4 w-4" aria-hidden />
        Share
      </button>
      <button
        type="button"
        className="btn btn-outline btn-sm gap-2"
        onClick={() => toast.info("PDF export is coming soon!")}
      >
        <Download className="h-4 w-4" aria-hidden />
        Export PDF
      </button>
    </div>
  );
}
