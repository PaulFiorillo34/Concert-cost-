"use client";

import { EFFECT_LABELS } from "@/lib/weather-labels";
import type { OverallWeatherEffect } from "@/types/weather";

const EFFECTS: OverallWeatherEffect[] = [
  "improved",
  "no_effect",
  "slightly_hurt",
  "ruined",
];

export function WeatherEffectSelect({
  value,
  onChange,
  disabled,
}: {
  value: OverallWeatherEffect;
  onChange: (e: OverallWeatherEffect) => void;
  disabled?: boolean;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {EFFECTS.map((effect) => (
        <button
          key={effect}
          type="button"
          disabled={disabled}
          onClick={() => onChange(effect)}
          className={`btn justify-start text-left ${
            value === effect ? "btn-primary" : "btn-outline"
          }`}
        >
          {EFFECT_LABELS[effect]}
        </button>
      ))}
    </div>
  );
}
