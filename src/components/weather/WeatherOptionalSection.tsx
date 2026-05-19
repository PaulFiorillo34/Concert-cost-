"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { WeatherConditionPicker } from "@/components/weather/WeatherConditionPicker";
import { WeatherEffectSelect } from "@/components/weather/WeatherEffectSelect";
import {
  WeatherImpactSliders,
  type ImpactValues,
} from "@/components/weather/WeatherImpactSliders";
import { EXPOSURE_LABELS } from "@/lib/weather-labels";
import {
  defaultWeatherFormState,
  type WeatherFormState,
} from "@/lib/weather-form-payload";
import type { VenueExposure } from "@/types/weather";

export function WeatherOptionalSection({
  form,
  onChange,
  disabled,
}: {
  form: WeatherFormState;
  onChange: (next: WeatherFormState) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);

  function updateImpact(key: keyof ImpactValues, value: number) {
    onChange({ ...form, [key]: value });
  }

  return (
    <section className="app-card card border border-dashed border-primary/30">
      <div className="card-body gap-3">
        <button
          type="button"
          className="flex w-full items-center justify-between text-left"
          onClick={() => setOpen(!open)}
          disabled={disabled}
        >
          <div>
            <h2 className="text-section-title">Weather (optional)</h2>
            <p className="text-muted text-sm">
              Log conditions and how they affected your night
            </p>
          </div>
          {open ? (
            <ChevronUp className="h-5 w-5 shrink-0" aria-hidden />
          ) : (
            <ChevronDown className="h-5 w-5 shrink-0" aria-hidden />
          )}
        </button>

        {open && (
          <div className="space-y-4 border-t border-base-300 pt-4">
            <WeatherConditionPicker
              value={form.weather_condition}
              onChange={(c) => onChange({ ...form, weather_condition: c })}
              disabled={disabled}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium">Temperature</label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="number"
                    className="input input-bordered w-full"
                    value={form.temperature}
                    onChange={(e) =>
                      onChange({ ...form, temperature: e.target.value })
                    }
                    disabled={disabled}
                    placeholder="72"
                  />
                  <select
                    className="select select-bordered"
                    value={form.temperature_unit}
                    onChange={(e) =>
                      onChange({
                        ...form,
                        temperature_unit: e.target.value as "F" | "C",
                      })
                    }
                    disabled={disabled}
                  >
                    <option value="F">°F</option>
                    <option value="C">°C</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Indoor / outdoor</label>
                <select
                  className="select select-bordered mt-1 w-full"
                  value={form.indoor_or_outdoor}
                  onChange={(e) =>
                    onChange({
                      ...form,
                      indoor_or_outdoor: e.target.value as VenueExposure,
                    })
                  }
                  disabled={disabled}
                >
                  {(Object.keys(EXPOSURE_LABELS) as VenueExposure[]).map(
                    (k) => (
                      <option key={k} value={k}>
                        {EXPOSURE_LABELS[k]}
                      </option>
                    ),
                  )}
                </select>
              </div>
            </div>
            <WeatherImpactSliders
              values={{
                comfort_level: form.comfort_level,
                crowd_energy_impact: form.crowd_energy_impact,
                mood_impact: form.mood_impact,
                sound_quality_impact: form.sound_quality_impact,
              }}
              onChange={updateImpact}
              disabled={disabled}
            />
            <WeatherEffectSelect
              value={form.overall_weather_effect}
              onChange={(v) => onChange({ ...form, overall_weather_effect: v })}
              disabled={disabled}
            />
            <textarea
              className="textarea textarea-bordered w-full min-h-20"
              placeholder="How did the weather affect the concert?"
              value={form.weather_notes}
              onChange={(e) =>
                onChange({ ...form, weather_notes: e.target.value })
              }
              disabled={disabled}
            />
            <button
              type="button"
              className="btn btn-ghost btn-xs"
              onClick={() => onChange(defaultWeatherFormState)}
              disabled={disabled}
            >
              Reset weather fields
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export { defaultWeatherFormState };
