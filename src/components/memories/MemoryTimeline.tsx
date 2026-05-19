"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Calendar, MapPin, Star } from "lucide-react";
import { WeatherBadge } from "@/components/weather/WeatherBadge";
import { formatDate } from "@/lib/concert-calculations";
import type { MemoryTimelineItem } from "@/types/memory";

export function MemoryTimeline({ items }: { items: MemoryTimelineItem[] }) {
  const reduceMotion = useReducedMotion();

  if (!items.length) {
    return (
      <div className="app-card card">
        <div className="card-body items-center py-14 text-center">
          <p className="max-w-md text-base-content/80">
            No memories match your filters. Try clearing filters or add a new
            memory.
          </p>
          <Link href="/memories/add" className="btn btn-primary btn-sm mt-4">
            Add a memory
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative scroll-smooth pb-8">
      <div className="memory-timeline-line hidden sm:block" aria-hidden />
      <ul className="relative space-y-10">
        {items.map((item, index) => (
          <motion.li
            key={item.id}
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.06 }}
            className={`relative sm:w-[calc(50%-2rem)] ${
              index % 2 === 0
                ? "sm:mr-auto sm:pr-8 polaroid-tilt-left"
                : "sm:ml-auto sm:pl-8 polaroid-tilt-right"
            }`}
          >
            <Link href={`/memories/${item.id}`} className="block">
              <article className="polaroid overflow-hidden transition-transform hover:scale-[1.02]">
                <div className="aspect-[4/3] bg-base-200">
                  {item.coverUrl ? (
                    <img
                      src={item.coverUrl}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/20 p-4 text-center">
                      <span className="text-3xl font-bold text-primary/80">
                        {item.concert.artist.charAt(0)}
                      </span>
                      <span className="text-muted mt-1 text-xs">
                        {item.concert.artist}
                      </span>
                    </div>
                  )}
                </div>
                <div className="space-y-2 p-4">
                  <h3 className="text-section-title line-clamp-1">{item.title}</h3>
                  <p className="text-sm font-medium text-base-content/80">
                    {item.concert.artist}
                  </p>
                  <p className="text-muted flex items-center gap-1 text-xs">
                    <MapPin className="h-3 w-3 shrink-0" aria-hidden />
                    <span className="line-clamp-1">
                      {item.concert.venue} · {item.concert.city}
                    </span>
                  </p>
                  <p className="text-muted flex items-center gap-1 text-xs">
                    <Calendar className="h-3 w-3 shrink-0" aria-hidden />
                    {formatDate(item.concert.concert_date)}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="badge badge-primary badge-sm gap-1">
                      <Star className="h-3 w-3" aria-hidden />
                      {item.overall_memory_rating}/10
                    </span>
                    <span className="badge badge-outline badge-sm">
                      Crowd {item.crowd_energy_rating}/10
                    </span>
                    {item.concert.id && (
                      <WeatherBadge
                        weather={item.concert.weather}
                        concertId={item.concert.id}
                        compact
                      />
                    )}
                  </div>
                  <p className="line-clamp-3 text-sm text-base-content/70">
                    {item.journal_entry}
                  </p>
                  {item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {item.tags.map((t) => (
                        <span key={t.id} className="badge badge-ghost badge-xs">
                          {t.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            </Link>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
