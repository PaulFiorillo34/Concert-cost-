-- Concert Journey Map schema (mirrors MCP migration create_concert_journey_schema)

alter table public.concerts
  add column if not exists country text not null default 'US',
  add column if not exists genre text;

create type public.bucket_item_type as enum (
  'dream_venue',
  'future_concert',
  'wishlist_pin'
);

create table public.concert_locations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  concert_id uuid not null references public.concerts (id) on delete cascade,
  latitude double precision not null,
  longitude double precision not null,
  formatted_address text,
  country text not null default 'US',
  geocode_source text not null default 'nominatim',
  geocode_place_id text,
  geocode_status text not null default 'ok' check (geocode_status in ('ok', 'failed', 'manual')),
  geocoded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint concert_locations_concert_id_unique unique (concert_id)
);

create index concert_locations_user_id_idx on public.concert_locations (user_id);

create table public.bucket_list_locations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item_type public.bucket_item_type not null,
  title text not null,
  artist text,
  venue text,
  city text not null,
  state text not null,
  country text not null default 'US',
  latitude double precision,
  longitude double precision,
  target_date date,
  notes text,
  is_completed boolean not null default false,
  linked_concert_id uuid references public.concerts (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index bucket_list_locations_user_id_idx on public.bucket_list_locations (user_id);

create table public.travel_stats (
  user_id uuid primary key references auth.users (id) on delete cascade,
  metrics jsonb not null default '{}',
  computed_at timestamptz not null default now()
);

create table public.achievement_definitions (
  id text primary key,
  title text not null,
  description text not null,
  icon_key text not null default 'award',
  threshold_json jsonb not null default '{}'
);

create table public.user_achievements (
  user_id uuid not null references auth.users (id) on delete cascade,
  achievement_id text not null references public.achievement_definitions (id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

create table public.user_journey_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  home_latitude double precision,
  home_longitude double precision,
  home_label text,
  preferred_map_theme text not null default 'dark',
  updated_at timestamptz not null default now()
);

-- triggers, seeds, RLS: see applied MCP migration
