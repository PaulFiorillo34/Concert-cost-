"use client";

import dynamic from "next/dynamic";
import type { JourneyMapPin } from "@/types/journey";

const JourneyMapInner = dynamic(
  () => import("./JourneyMapInner").then((m) => m.JourneyMapInner),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[min(60vh,520px)] w-full items-center justify-center rounded-2xl bg-base-300/40">
        <span className="text-muted text-sm">Loading map…</span>
      </div>
    ),
  },
);

export function JourneyMap({
  pins,
  highlightId,
  replayIndex,
}: {
  pins: JourneyMapPin[];
  highlightId?: string | null;
  replayIndex?: number | null;
}) {
  return (
    <JourneyMapInner
      pins={pins}
      highlightId={highlightId}
      replayIndex={replayIndex}
    />
  );
}
