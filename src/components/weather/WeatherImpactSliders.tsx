"use client";

const SLIDERS = [
  { key: "comfort_level", label: "Comfort level" },
  { key: "crowd_energy_impact", label: "Crowd energy impact" },
  { key: "mood_impact", label: "Mood impact" },
  { key: "sound_quality_impact", label: "Sound quality impact" },
] as const;

export type ImpactValues = Record<(typeof SLIDERS)[number]["key"], number>;

export function WeatherImpactSliders({
  values,
  onChange,
  disabled,
}: {
  values: ImpactValues;
  onChange: (key: keyof ImpactValues, value: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-4">
      {SLIDERS.map(({ key, label }) => (
        <div key={key}>
          <div className="mb-1 flex justify-between text-sm">
            <span>{label}</span>
            <span className="font-bold text-primary">{values[key]}/10</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            value={values[key]}
            disabled={disabled}
            onChange={(e) => onChange(key, parseInt(e.target.value, 10))}
            className="fun-range w-full"
          />
        </div>
      ))}
    </div>
  );
}
