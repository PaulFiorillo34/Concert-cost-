export const DAISY_THEMES = [
  "light",
  "dark",
  "cupcake",
  "retro",
  "synthwave",
  "forest",
  "night",
] as const;

export type DaisyTheme = (typeof DAISY_THEMES)[number];

export const THEME_STORAGE_KEY = "concert-cost-theme";

export const DEFAULT_THEME: DaisyTheme = "light";

export const COST_FIELDS = [
  { key: "ticket_cost", label: "Ticket cost" },
  { key: "ticket_fees", label: "Ticket fees" },
  { key: "parking_cost", label: "Parking cost" },
  { key: "food_drink_cost", label: "Food and drink cost" },
  { key: "merchandise_cost", label: "Merchandise cost" },
  { key: "lodging_cost", label: "Hotel or lodging cost" },
  { key: "travel_cost", label: "Travel or gas cost" },
  { key: "other_cost", label: "Other cost" },
] as const;
