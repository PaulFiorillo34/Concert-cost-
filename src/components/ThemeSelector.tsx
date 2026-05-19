"use client";

import { useEffect, useState } from "react";
import { Palette } from "lucide-react";
import {
  DAISY_THEMES,
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  type DaisyTheme,
} from "@/lib/constants";

function applyTheme(theme: DaisyTheme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(THEME_STORAGE_KEY, theme);
}

export function ThemeSelector({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<DaisyTheme>(DEFAULT_THEME);

  useEffect(() => {
    const stored = localStorage.getItem(THEME_STORAGE_KEY) as DaisyTheme | null;
    const initial =
      stored && DAISY_THEMES.includes(stored) ? stored : DEFAULT_THEME;
    setTheme(initial);
  }, []);

  return (
    <label className={`form-control w-full max-w-xs ${className}`}>
      <div className="label py-0">
        <span className="label-text flex items-center gap-1 text-xs font-medium">
          <Palette className="h-3.5 w-3.5" aria-hidden />
          Theme
        </span>
      </div>
      <select
        className="select select-bordered select-sm w-full capitalize focus-ring"
        value={theme}
        onChange={(e) => {
          const next = e.target.value as DaisyTheme;
          setTheme(next);
          applyTheme(next);
        }}
        aria-label="Choose app theme"
      >
        {DAISY_THEMES.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>
    </label>
  );
}
