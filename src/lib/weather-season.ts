/** Northern hemisphere seasons (documented assumption for spending-by-season charts). */
export type Season = "winter" | "spring" | "summer" | "fall";

export function getSeason(dateStr: string): Season {
  const d = new Date(dateStr + "T12:00:00");
  const month = d.getMonth() + 1;
  if (month === 12 || month <= 2) return "winter";
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  return "fall";
}

export const SEASON_LABELS: Record<Season, string> = {
  winter: "Winter",
  spring: "Spring",
  summer: "Summer",
  fall: "Fall",
};
