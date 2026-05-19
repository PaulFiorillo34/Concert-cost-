"use client";

import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { AlertCircle } from "lucide-react";
import { COST_FIELDS } from "@/lib/constants";
import { totalCostFromCosts } from "@/lib/concert-calculations";
import { friendlyDbError } from "@/lib/auth-messages";
import {
  WeatherOptionalSection,
  defaultWeatherFormState,
} from "@/components/weather/WeatherOptionalSection";
import {
  hasWeatherData,
  weatherFormToInsert,
  type WeatherFormState,
} from "@/lib/weather-form-payload";
import { createClient } from "@/lib/supabase/client";

const emptyCosts = {
  ticket_cost: 0,
  ticket_fees: 0,
  parking_cost: 0,
  food_drink_cost: 0,
  merchandise_cost: 0,
  lodging_cost: 0,
  travel_cost: 0,
  other_cost: 0,
};

const initialState = {
  concert_name: "",
  artist: "",
  venue: "",
  city: "",
  state: "",
  country: "US",
  genre: "",
  concert_date: "",
  distance_from_home: "0",
  hours_at_event: "3",
  notes: "",
  fun_rating: 7,
  ...Object.fromEntries(COST_FIELDS.map(({ key }) => [key, "0"])),
};

export function AddConcertForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [form, setForm] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [weatherForm, setWeatherForm] =
    useState<WeatherFormState>(defaultWeatherFormState);

  const costs = useMemo(
    () =>
      COST_FIELDS.reduce(
        (acc, { key }) => ({
          ...acc,
          [key]: parseFloat(form[key as keyof typeof form] as string) || 0,
        }),
        { ...emptyCosts },
      ),
    [form],
  );

  const total = totalCostFromCosts(costs);

  function updateField(name: string, value: string | number) {
    setForm((prev) => ({ ...prev, [name]: value }));
    setError(null);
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
      setError("You need to be logged in to save a concert.");
      setLoading(false);
      return;
    }

    const { data: created, error: insertError } = await supabase
      .from("concerts")
      .insert({
      concert_name: form.concert_name.trim(),
      artist: form.artist.trim(),
      venue: form.venue.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      country: form.country.trim() || "US",
      genre: form.genre.trim() || null,
      concert_date: form.concert_date,
      distance_from_home: parseFloat(form.distance_from_home) || 0,
      hours_at_event: parseFloat(form.hours_at_event) || 1,
      ticket_cost: costs.ticket_cost,
      ticket_fees: costs.ticket_fees,
      parking_cost: costs.parking_cost,
      food_drink_cost: costs.food_drink_cost,
      merchandise_cost: costs.merchandise_cost,
      lodging_cost: costs.lodging_cost,
      travel_cost: costs.travel_cost,
      other_cost: costs.other_cost,
      fun_rating: form.fun_rating,
      notes: form.notes.trim() || null,
    })
      .select("id")
      .single();

    if (insertError || !created) {
      setLoading(false);
      setError(friendlyDbError(insertError?.message ?? "Could not save concert"));
      return;
    }

    if (hasWeatherData(weatherForm)) {
      const { error: weatherError } = await supabase
        .from("concert_weather")
        .insert(weatherFormToInsert(created.id, weatherForm));

      if (weatherError) {
        setLoading(false);
        setError(friendlyDbError(weatherError.message));
        return;
      }
    }

    try {
      const geoRes = await fetch("/api/geocode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          venue: form.venue.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          country: form.country.trim() || "US",
          concertId: created.id,
        }),
      });
      const geo = await geoRes.json();
      if (geo.failed) {
        toast.info("Map pin pending", {
          description: "Could not geocode this venue — use Journey → Geocode all concerts later.",
        });
      }
    } catch {
      /* non-blocking */
    }

    setLoading(false);

    setForm(initialState);
    setWeatherForm(defaultWeatherFormState);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.scrollTo({ top: 0, behavior: "smooth" });
    toast.success("Concert saved!", {
      description: "Your dashboard and concert list are updated.",
      action: {
        label: "View dashboard",
        onClick: () => {
          window.location.href = "/dashboard";
        },
      },
    });
  }

  return (
    <>
      <ul className="steps steps-horizontal mb-6 w-full text-xs sm:text-sm">
        <li className="step step-primary">Details</li>
        <li className="step step-primary">Costs</li>
        <li className="step step-primary">Fun</li>
      </ul>

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="page-sections pb-28 sm:pb-6"
      >
        {error && (
          <div role="alert" className="alert alert-error shadow-sm">
            <AlertCircle className="h-5 w-5 shrink-0" aria-hidden />
            <span>{error}</span>
          </div>
        )}

        <section className="app-card card bg-base-200/30">
          <div className="card-body gap-4">
            <h2 className="text-section-title">Concert details</h2>
            <p className="text-muted">
              Tell us where you went and when.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Concert name"
                id="concert_name"
                value={form.concert_name}
                onChange={(v) => updateField("concert_name", v)}
                required
                disabled={loading}
                className="sm:col-span-2"
              />
              <Field
                label="Artist or band"
                id="artist"
                value={form.artist}
                onChange={(v) => updateField("artist", v)}
                required
                disabled={loading}
              />
              <Field
                label="Venue"
                id="venue"
                value={form.venue}
                onChange={(v) => updateField("venue", v)}
                required
                disabled={loading}
              />
              <Field
                label="City"
                id="city"
                value={form.city}
                onChange={(v) => updateField("city", v)}
                required
                disabled={loading}
              />
              <Field
                label="State"
                id="state"
                value={form.state}
                onChange={(v) => updateField("state", v)}
                required
                disabled={loading}
                placeholder="CA"
              />
              <Field
                label="Country"
                id="country"
                value={form.country}
                onChange={(v) => updateField("country", v)}
                disabled={loading}
                placeholder="US"
              />
              <Field
                label="Genre (optional)"
                id="genre"
                value={form.genre}
                onChange={(v) => updateField("genre", v)}
                disabled={loading}
                placeholder="Rock, festival, etc."
              />
              <Field
                label="Concert date"
                id="concert_date"
                type="date"
                value={form.concert_date}
                onChange={(v) => updateField("concert_date", v)}
                required
                disabled={loading}
              />
              <Field
                label="Distance from home (miles)"
                id="distance_from_home"
                type="number"
                min="0"
                step="0.1"
                value={form.distance_from_home}
                onChange={(v) => updateField("distance_from_home", v)}
                disabled={loading}
                helper="How far you traveled — use the same approach each time."
              />
              <Field
                label="Hours at the event"
                id="hours_at_event"
                type="number"
                min="0.5"
                step="0.5"
                value={form.hours_at_event}
                onChange={(v) => updateField("hours_at_event", v)}
                required
                disabled={loading}
                helper="Include doors, openers, and the main show."
              />
              <div className="form-row sm:col-span-2">
                <label htmlFor="notes" className="text-sm font-medium">
                  Notes
                </label>
                <textarea
                  id="notes"
                  className="textarea textarea-bordered textarea-md min-h-24 w-full focus-ring"
                  placeholder="Favorite song, who you went with, anything memorable…"
                  value={form.notes}
                  onChange={(e) => updateField("notes", e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="app-card card bg-base-200/30">
          <div className="card-body gap-4">
            <h2 className="text-section-title">Costs</h2>
            <p className="text-muted">
              Enter amounts in dollars. Leave blank fields as zero.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {COST_FIELDS.map(({ key, label }) => (
                <MoneyField
                  key={key}
                  label={label}
                  id={key}
                  value={form[key as keyof typeof form] as string}
                  onChange={(v) => updateField(key, v)}
                  disabled={loading}
                />
              ))}
            </div>
            <div className="rounded-xl bg-primary/10 px-4 py-3">
              <p className="text-sm font-medium text-base-content/70">
                Total concert cost (calculated)
              </p>
              <p className="text-2xl font-bold text-primary">
                ${total.toFixed(2)}
              </p>
            </div>
          </div>
        </section>

        <section className="app-card card bg-base-200/30">
          <div className="card-body gap-4">
            <h2 className="text-section-title">Fun rating</h2>
            <p className="text-muted">
              How much fun was it, from 1 (Terrible Time) to 10 (Best Time
              Ever)?
            </p>
            <div className="px-1">
              <input
                type="range"
                min={1}
                max={10}
                step={1}
                value={form.fun_rating}
                onChange={(e) =>
                  updateField("fun_rating", parseInt(e.target.value, 10))
                }
                disabled={loading}
                className="fun-range w-full"
              />
              <div className="mt-2 flex justify-between px-1 text-xs text-base-content/60">
                <span>1 — Terrible Time</span>
                <span className="text-base font-bold text-primary">
                  {form.fun_rating}
                </span>
                <span>10 — Best Time Ever</span>
              </div>
            </div>
          </div>
        </section>

        <WeatherOptionalSection
          form={weatherForm}
          onChange={setWeatherForm}
          disabled={loading}
        />

        <button
          type="submit"
          className={`btn btn-primary btn-lg w-full focus-ring ${loading ? "loading" : ""}`}
          disabled={loading}
        >
          {loading ? "Saving…" : "Save concert"}
        </button>
      </form>

      <div className="fixed bottom-16 left-0 right-0 z-30 border-t border-base-300 bg-base-100/95 px-4 py-3 shadow-lg backdrop-blur-sm sm:hidden">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-muted text-xs">Total cost</p>
            <p className="text-lg font-bold text-primary">
              ${total.toFixed(2)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-muted text-xs">Fun rating</p>
            <p className="text-lg font-bold">{form.fun_rating}/10</p>
          </div>
        </div>
      </div>
    </>
  );
}

function Field({
  label,
  id,
  value,
  onChange,
  type = "text",
  required,
  min,
  step,
  placeholder,
  helper,
  className = "",
  disabled,
}: {
  label: string;
  id: string;
  value: string | number;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  min?: string;
  step?: string;
  placeholder?: string;
  helper?: string;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <div className={`form-row ${className}`}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div>
        <input
          id={id}
          type={type}
          className="input input-bordered input-md w-full focus-ring"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          min={min}
          step={step}
          placeholder={placeholder}
          disabled={disabled}
        />
        {helper && <p className="text-muted mt-1">{helper}</p>}
      </div>
    </div>
  );
}

function MoneyField({
  label,
  id,
  value,
  onChange,
  disabled,
}: {
  label: string;
  id: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="form-row">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <label className="input-group">
        <span className="bg-base-200">$</span>
        <input
          id={id}
          type="number"
          min="0"
          step="0.01"
          className="input input-bordered input-md w-full grow focus-ring"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
        />
      </label>
    </div>
  );
}
