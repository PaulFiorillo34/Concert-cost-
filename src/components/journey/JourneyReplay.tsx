"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";
import { formatDate } from "@/lib/concert-calculations";
import { sortPinsByDate } from "@/lib/journey-routes";
import { JourneyMap } from "@/components/journey/JourneyMap";
import type { JourneyMapPin } from "@/types/journey";

export function JourneyReplay({ pins }: { pins: JourneyMapPin[] }) {
  const reduceMotion = useReducedMotion();
  const ordered = useMemo(
    () => sortPinsByDate(pins.filter((p) => p.kind === "concert")),
    [pins],
  );
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  const current = ordered[index] ?? null;

  useEffect(() => {
    if (!playing || reduceMotion || !ordered.length) return;
    const t = setInterval(() => {
      setIndex((i) => (i + 1 >= ordered.length ? 0 : i + 1));
    }, 2500);
    return () => clearInterval(t);
  }, [playing, ordered.length, reduceMotion]);

  if (!ordered.length) {
    return (
      <div className="app-card card">
        <div className="card-body py-12 text-center text-base-content/70">
          Geocode at least one concert to replay your journey.
        </div>
      </div>
    );
  }

  return (
    <div className="page-sections">
      <JourneyMap pins={ordered} replayIndex={index} />
      <motion.div
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        key={current?.id}
        className="journey-glass p-4"
      >
        {current && (
          <>
            <p className="text-section-title">{current.label}</p>
            <p className="text-sm text-base-content/80">{current.artist}</p>
            <p className="text-muted text-xs">
              {current.venue} · {current.date ? formatDate(current.date) : ""}
            </p>
            <p className="mt-2 text-sm">
              Fun {current.funRating}/10 · Stop {index + 1} of {ordered.length}
            </p>
          </>
        )}
      </motion.div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="btn btn-primary gap-2"
          onClick={() => setPlaying(!playing)}
        >
          {playing ? (
            <Pause className="h-4 w-4" aria-hidden />
          ) : (
            <Play className="h-4 w-4" aria-hidden />
          )}
          {playing ? "Pause" : "Play journey"}
        </button>
        <input
          type="range"
          min={0}
          max={Math.max(0, ordered.length - 1)}
          value={index}
          onChange={(e) => {
            setPlaying(false);
            setIndex(parseInt(e.target.value, 10));
          }}
          className="range range-primary flex-1"
        />
      </div>
    </div>
  );
}
