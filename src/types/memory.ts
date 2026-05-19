import type { Concert } from "@/types/concert";
import type { ConcertWeather } from "@/types/weather";

export type MediaType = "photo" | "video" | "ticket";

export type ConcertMemory = {
  id: string;
  user_id: string;
  concert_id: string;
  title: string;
  journal_entry: string;
  best_moment: string | null;
  favorite_song: string | null;
  crowd_energy_rating: number;
  overall_memory_rating: number;
  who_i_went_with: string | null;
  would_attend_again: boolean;
  created_at: string;
  updated_at: string;
};

export type MemoryTag = {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
};

export type MediaUpload = {
  id: string;
  user_id: string;
  memory_id: string;
  concert_id: string;
  storage_path: string;
  media_type: MediaType;
  mime_type: string;
  file_name: string;
  file_size_bytes: number;
  created_at: string;
};

export type MemoryTimelineItem = ConcertMemory & {
  concert: Pick<
    Concert,
    | "concert_name"
    | "artist"
    | "venue"
    | "city"
    | "state"
    | "concert_date"
    | "fun_rating"
  > & {
    id?: string;
    weather?: ConcertWeather | null;
  };
  tags: MemoryTag[];
  media: MediaUpload[];
  coverUrl: string | null;
};

export type MemoryInsert = Omit<
  ConcertMemory,
  "id" | "user_id" | "created_at" | "updated_at"
>;

export type HighlightWinner = {
  key: string;
  title: string;
  description: string;
  item: MemoryTimelineItem | null;
};
