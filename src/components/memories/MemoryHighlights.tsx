"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Sparkles } from "lucide-react";
import type { HighlightWinner } from "@/types/memory";

export function MemoryHighlights({ highlights }: { highlights: HighlightWinner[] }) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {highlights.map((h, i) => (
        <motion.div
          key={h.key}
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08 }}
          className="glass-panel p-5"
        >
          <div className="mb-2 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" aria-hidden />
            <h3 className="text-section-title">{h.title}</h3>
          </div>
          <p className="text-body text-base-content/80">{h.description}</p>
          {h.item ? (
            <Link
              href={`/memories/${h.item.id}`}
              className="btn btn-primary btn-sm mt-4"
            >
              View memory
            </Link>
          ) : (
            <p className="text-muted mt-4 text-sm">Add memories to unlock this highlight.</p>
          )}
        </motion.div>
      ))}
    </div>
  );
}
