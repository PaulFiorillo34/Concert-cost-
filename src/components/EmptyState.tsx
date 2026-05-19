"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Music2 } from "lucide-react";

export function EmptyState({
  message = "No concerts logged yet. Add your first concert to start seeing your dashboard.",
  showAddLink = true,
}: {
  message?: string;
  showAddLink?: boolean;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="app-card card">
      <div className="card-body items-center py-14 text-center">
        <motion.div
          initial={reduceMotion ? false : { scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10"
        >
          <Music2
            className={`h-10 w-10 text-primary ${reduceMotion ? "" : "animate-gentle-pulse"}`}
            aria-hidden
          />
        </motion.div>
        <p className="max-w-md text-base-content/80">{message}</p>
        <ol className="text-muted mt-4 max-w-sm list-inside list-decimal space-y-1 text-left text-xs sm:mx-auto sm:text-center">
          <li>Add a concert with costs and fun rating</li>
          <li>See it on My Concerts</li>
          <li>Watch your Dashboard fill in</li>
        </ol>
        {showAddLink && (
          <Link href="/add" className="btn btn-primary btn-sm mt-6 focus-ring">
            Add your first concert
          </Link>
        )}
      </div>
    </div>
  );
}
