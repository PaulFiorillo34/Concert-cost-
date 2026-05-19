"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { CloudDownload, Loader2 } from "lucide-react";
import { WeatherConditionPicker } from "@/components/weather/WeatherConditionPicker";
import { WeatherEffectSelect } from "@/components/weather/WeatherEffectSelect";
import {
  WeatherImpactSliders,
  type ImpactValues,
} from "@/components/weather/WeatherImpactSliders";
import { friendlyDbError } from "@/lib/auth-messages";
import {
  defaultWeatherFormState,
  weatherFormToInsert,
  type WeatherFormState,
} from "@/lib/weather-form-payload";
import { EXPOSURE_LABELS } from "@/lib/weather-labels";
import { upsertWeatherAnalyticsCacheClient } from "@/lib/weather-cache-client";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/concert-calculations";
import type { Concert } from "@/types/concert";
import type { ConcertWeather, VenueExposure, WeatherDataSource } from "@/types/weather";

function toFormState(initial: ConcertWeather): WeatherFormState {
  return {
    temperature: initial.temperature != null ? String(initial.temperature) : "",
    temperature_unit: initial.temperature_unit,
    weather_condition: initial.weather_condition,
    indoor_or_outdoor: initial.indoor_or_outdoor,
    weather_severity_rating: initial.weather_severity_rating,
    comfort_level: initial.comfort_level,
    crowd_energy_impact: initial.crowd_energy_impact,
    mood_impact: initial.mood_impact,
    sound_quality_impact: initial.sound_quality_impact,
    overall_weather_effect: initial.overall_weather_effect,
    weather_notes: initial.weather_notes ?? "",
  };
}

export function WeatherForm({
  concert,
  initial,
}: {
  concert: Concert;
  initial: ConcertWeather | null;
}) {
  const router = useRouter();
  const isEdit = !!initial;
  const [form, setForm] = useState<WeatherFormState>(
    initial ? toFormState(initial) : defaultWeatherFormState,
  );
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiMeta, setApiMeta] = useState<{
    data_source: WeatherDataSource;
    api_provider: string | null;
    api_location_query: string | null;
    api_fetched_at: string | null;
    api_raw: Record<string, unknown> | null;
    is_manual_override: boolean;
  }>({
    data_source: initial?.data_source ?? "manual",
    api_provider: initial?.api_provider ?? null,
    api_location_query: initial?.api_location_query ?? null,
    api_fetched_at: initial?.api_fetched_at ?? null,
    api_raw: initial?.api_raw ?? null,
    is_manual_override: initial?.is_manual_override ?? true,
  });

  function updateImpact(key: keyof ImpactValues, value: number) {
    setForm((p) => ({ ...p, [key]: value }));
  }

  async function fetchHistoricalWeather() {
    setFetching(true);
    try {
      const res = await fetch("/api/weather/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          concertDate: concert.concert_date,
          city: concert.city,
          state: concert.state,
        }),
      });
      const data = await res.json();
      if (data.manualFallback) {
        toast.info("Manual entry mode", {
          description:
            "No API key configured or lookup failed. Enter weather yourself.",
        });
        return;
      }
      setForm((p) => ({
        ...p,
        temperature: String(data.temperature),
        temperature_unit: data.temperatureUnit ?? "F",
        weather_condition: data.condition,
        weather_severity_rating: data.severitySuggestion ?? p.weather_severity_rating,
      }));
      setApiMeta({
        data_source: data.source as WeatherDataSource,
        api_provider: data.source,
        api_location_query: `${concert.city}, ${concert.state}`,
        api_fetched_at: new Date().toISOString(),
        api_raw: data.raw ?? null,
        is_manual_override: false,
      });
      toast.success("Weather data loaded");
    } catch {
      toast.error("Could not fetch weather", {
        description: "Please enter conditions manually.",
      });
    } finally {
      setFetching(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setError("You need to be logged in.");
      setLoading(false);
      return;
    }

    const payload = weatherFormToInsert(concert.id, form, apiMeta);

    const { error: upsertError } = await supabase
      .from("concert_weather")
      .upsert(payload, { onConflict: "concert_id" });

    setLoading(false);

    if (upsertError) {
      setError(friendlyDbError(upsertError.message));
      return;
    }

    const { data: allRows } = await supabase
      .from("concert_weather")
      .select("*, concerts (*)");

    const cacheRows: { concert: Concert; weather: ConcertWeather }[] = [];
    for (const row of allRows ?? []) {
      const c = row.concerts as Concert | null;
      if (!c) continue;
      const { concerts: _x, ...weather } = row;
      cacheRows.push({ concert: c, weather: weather as ConcertWeather });
    }
    await upsertWeatherAnalyticsCacheClient(supabase, user.id, cacheRows);

    toast.success(isEdit ? "Weather updated" : "Weather logged");
    router.push("/weather");
    router.refresh();
  }

  async function handleDelete() {
    if (!initial || !confirm("Remove weather log for this concert?")) return;
    setLoading(true);
    const supabase = createClient();
    const { error: delError } = await supabase
      .from("concert_weather")
      .delete()
      .eq("id", initial.id);
    setLoading(false);
    if (delError) {
      toast.error(friendlyDbError(delError.message));
      return;
    }
    toast.success("Weather log removed");
    router.push("/weather/log");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="page-sections">
      {error && (
        <div role="alert" className="alert alert-error">
          <span>{error}</span>
        </div>
      )}

      <section className="weather-glass p-4 sm:p-6">
        <h2 className="text-section-title">{concert.concert_name}</h2>
        <p className="text-muted mt-1">
          {concert.artist} · {concert.venue} · {formatDate(concert.concert_date)}
        </p>
        <p className="text-sm text-base-content/70">
          {concert.city}, {concert.state}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-outline btn-sm gap-2"
            onClick={fetchHistoricalWeather}
            disabled={fetching || loading}
          >
            {fetching ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <CloudDownload className="h-4 w-4" aria-hidden />
            )}
            Fetch historical weather
          </button>
          {apiMeta.is_manual_override ? (
            <span className="badge badge-ghost">Manual entry</span>
          ) : (
            <span className="badge badge-primary badge-outline">
              API: {apiMeta.api_provider}
            </span>
          )}
        </div>
      </section>

      <section className="app-card card">
        <div className="card-body gap-4">
          <h3 className="text-section-title">Conditions</h3>
          <WeatherConditionPicker
            value={form.weather_condition}
            onChange={(c) => setForm((p) => ({ ...p, weather_condition: c }))}
            disabled={loading}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="form-row">
              <label htmlFor="temperature" className="text-sm font-medium">
                Temperature
              </label>
              <div className="flex gap-2">
                <input
                  id="temperature"
                  type="number"
                  step="0.1"
                  className="input input-bordered w-full"
                  value={form.temperature}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, temperature: e.target.value }))
                  }
                  disabled={loading}
                  placeholder="72"
                />
                <select
                  className="select select-bordered"
                  value={form.temperature_unit}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      temperature_unit: e.target.value as "F" | "C",
                    }))
                  }
                  disabled={loading}
                >
                  <option value="F">°F</option>
                  <option value="C">°C</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <span className="text-sm font-medium">Venue exposure</span>
              <select
                className="select select-bordered w-full"
                value={form.indoor_or_outdoor}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    indoor_or_outdoor: e.target.value as VenueExposure,
                  }))
                }
                disabled={loading}
              >
                {(Object.keys(EXPOSURE_LABELS) as VenueExposure[]).map((k) => (
                  <option key={k} value={k}>
                    {EXPOSURE_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <div className="mb-1 flex justify-between text-sm">
              <span>Weather severity</span>
              <span className="font-bold text-primary">
                {form.weather_severity_rating}/10
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              value={form.weather_severity_rating}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  weather_severity_rating: parseInt(e.target.value, 10),
                }))
              }
              disabled={loading}
              className="fun-range w-full"
            />
          </div>
        </div>
      </section>

      <section className="app-card card">
        <div className="card-body gap-4">
          <h3 className="text-section-title">How weather affected you</h3>
          <WeatherImpactSliders
            values={{
              comfort_level: form.comfort_level,
              crowd_energy_impact: form.crowd_energy_impact,
              mood_impact: form.mood_impact,
              sound_quality_impact: form.sound_quality_impact,
            }}
            onChange={updateImpact}
            disabled={loading}
          />
          <div>
            <p className="mb-2 text-sm font-medium">Overall weather effect</p>
            <WeatherEffectSelect
              value={form.overall_weather_effect}
              onChange={(v) =>
                setForm((p) => ({ ...p, overall_weather_effect: v }))
              }
              disabled={loading}
            />
          </div>
        </div>
      </section>

      <section className="app-card card">
        <div className="card-body gap-2">
          <label htmlFor="weather_notes" className="text-section-title">
            How did the weather affect the concert?
          </label>
          <textarea
            id="weather_notes"
            className="textarea textarea-bordered min-h-28 w-full"
            placeholder="Rain actually made the concert more memorable…"
            value={form.weather_notes}
            onChange={(e) =>
              setForm((p) => ({ ...p, weather_notes: e.target.value }))
            }
            disabled={loading}
          />
        </div>
      </section>

      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="submit"
          className={`btn btn-primary flex-1 ${loading ? "loading" : ""}`}
          disabled={loading}
        >
          {loading ? "Saving…" : isEdit ? "Update weather" : "Save weather"}
        </button>
        {isEdit && (
          <button
            type="button"
            className="btn btn-outline btn-error"
            onClick={handleDelete}
            disabled={loading}
          >
            Delete log
          </button>
        )}
      </div>
    </form>
  );
}
