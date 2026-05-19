"use client";

import {
  CONDITION_ICONS,
  CONDITION_LABELS,
  WEATHER_CONDITIONS,
} from "@/lib/weather-labels";
import type { WeatherCondition } from "@/types/weather";

export function WeatherConditionPicker({
  value,
  onChange,
  disabled,
}: {
  value: WeatherCondition;
  onChange: (c: WeatherCondition) => void;
  disabled?: boolean;
}) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-3">
      {WEATHER_CONDITIONS.map((condition) => {
        const Icon = CONDITION_ICONS[condition];
        const active = value === condition;
        return (
          <button
            key={condition}
            type="button"
            disabled={disabled}
            onClick={() => onChange(condition)}
            className={`btn btn-sm h-auto flex-col gap-1 py-3 ${
              active ? "btn-primary" : "btn-ghost border border-base-300"
            }`}
          >
            <Icon className="h-5 w-5" aria-hidden />
            <span className="text-[10px] leading-tight sm:text-xs">
              {CONDITION_LABELS[condition]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
