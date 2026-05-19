"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  Award,
  Building2,
  Car,
  Compass,
  Map,
  Music,
  Route,
} from "lucide-react";
import type { AchievementDefinition, UserAchievement } from "@/types/journey";

const ICONS: Record<string, typeof Award> = {
  car: Car,
  route: Route,
  "building-2": Building2,
  map: Map,
  music: Music,
  compass: Compass,
  award: Award,
};

export function JourneyAchievements({
  definitions,
  unlocked,
}: {
  definitions: AchievementDefinition[];
  unlocked: UserAchievement[];
}) {
  const reduceMotion = useReducedMotion();
  const unlockedSet = new Set(unlocked.map((u) => u.achievement_id));

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {definitions.map((def, i) => {
        const Icon = ICONS[def.icon_key] ?? Award;
        const isOn = unlockedSet.has(def.id);
        return (
          <motion.div
            key={def.id}
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className={`journey-glass p-4 ${isOn ? "ring-2 ring-primary/40" : "opacity-60"}`}
          >
            <Icon
              className={`mb-2 h-8 w-8 ${isOn ? "text-primary" : "text-base-content/40"}`}
              aria-hidden
            />
            <p className="font-semibold">{def.title}</p>
            <p className="text-muted mt-1 text-sm">{def.description}</p>
            {isOn && (
              <span className="badge badge-primary badge-sm mt-2">Unlocked</span>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
