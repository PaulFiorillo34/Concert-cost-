import type { Concert } from "@/types/concert";

export type WeatherCondition =
  | "sunny"
  | "rainy"
  | "thunderstorm"
  | "snow"
  | "humid"
  | "windy"
  | "cloudy"
  | "extreme_heat"
  | "cold";

export type VenueExposure = "indoor" | "outdoor" | "mixed";

export type OverallWeatherEffect =
  | "improved"
  | "no_effect"
  | "slightly_hurt"
  | "ruined";

export type WeatherDataSource =
  | "manual"
  | "openweather"
  | "weatherapi"
  | "visualcrossing";

export type ConcertWeather = {
  id: string;
  user_id: string;
  concert_id: string;
  temperature: number | null;
  temperature_unit: "F" | "C";
  weather_condition: WeatherCondition;
  indoor_or_outdoor: VenueExposure;
  weather_severity_rating: number;
  comfort_level: number;
  crowd_energy_impact: number;
  mood_impact: number;
  sound_quality_impact: number;
  overall_weather_effect: OverallWeatherEffect;
  weather_notes: string | null;
  data_source: WeatherDataSource;
  api_provider: string | null;
  api_location_query: string | null;
  api_fetched_at: string | null;
  api_raw: Record<string, unknown> | null;
  is_manual_override: boolean;
  created_at: string;
  updated_at: string;
};

export type ConcertWeatherInsert = Omit<
  ConcertWeather,
  "id" | "user_id" | "created_at" | "updated_at"
>;

export type ConcertWithWeather = Concert & {
  weather: ConcertWeather | null;
};

export type WeatherRow = {
  concert: Concert;
  weather: ConcertWeather;
};

export type WeatherInsight = {
  id: string;
  message: string;
  severity: "positive" | "neutral" | "negative";
  metricKey: string;
};

export type WeatherMetrics = {
  totalLogged: number;
  rainShowsCount: number;
  mostCommonCondition: WeatherCondition | null;
  bestOutdoorComfortAvg: number | null;
  avgFunByCondition: { condition: string; label: string; avgFun: number; count: number }[];
  spendingBySeason: { season: string; total: number; count: number }[];
  outdoorComfortByCondition: {
    condition: string;
    label: string;
    avgComfort: number;
    count: number;
  }[];
  severityVsFun: { name: string; severity: number; funRating: number }[];
  conditionCounts: { condition: string; label: string; count: number }[];
  moodTimeline: { date: string; mood: number; label: string }[];
  dominantCondition: WeatherCondition | null;
};
