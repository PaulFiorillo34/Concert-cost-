import type { Concert } from "@/types/concert";
import type { ConcertWeather } from "@/types/weather";

export type BucketItemType = "dream_venue" | "future_concert" | "wishlist_pin";

export type ConcertLocation = {
  id: string;
  user_id: string;
  concert_id: string;
  latitude: number;
  longitude: number;
  formatted_address: string | null;
  country: string;
  geocode_source: string;
  geocode_place_id: string | null;
  geocode_status: "ok" | "failed" | "manual";
  geocoded_at: string;
  created_at: string;
  updated_at: string;
};

export type BucketListItem = {
  id: string;
  user_id: string;
  item_type: BucketItemType;
  title: string;
  artist: string | null;
  venue: string | null;
  city: string;
  state: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
  target_date: string | null;
  notes: string | null;
  is_completed: boolean;
  linked_concert_id: string | null;
  created_at: string;
  updated_at: string;
};

export type JourneyMapPin = {
  kind: "concert" | "bucket";
  id: string;
  concertId?: string;
  latitude: number;
  longitude: number;
  label: string;
  artist: string;
  venue: string;
  city: string;
  state: string;
  country: string;
  date: string | null;
  totalCost: number;
  funRating: number | null;
  genre: string | null;
  weather: ConcertWeather | null;
  photoUrl: string | null;
  bucketType?: BucketItemType;
  isCompleted?: boolean;
  concert?: Concert;
};

export type JourneyMetrics = {
  totalMiles: number;
  statesVisited: number;
  countriesVisited: number;
  citiesVisited: number;
  mostVisitedVenue: string | null;
  mostVisitedCity: string | null;
  averageTripCost: number;
  favoriteDestination: string | null;
  longestTripMiles: number;
  frequentDestinationCity: string | null;
};

export type AchievementDefinition = {
  id: string;
  title: string;
  description: string;
  icon_key: string;
  threshold_json: Record<string, unknown>;
};

export type UserAchievement = {
  user_id: string;
  achievement_id: string;
  unlocked_at: string;
};

export type JourneyFilterParams = {
  artist?: string;
  year?: string;
  genre?: string;
  minCost?: string;
  maxCost?: string;
  minFun?: string;
  maxFun?: string;
  weather?: string;
  exposure?: string;
  showBucket?: string;
};
