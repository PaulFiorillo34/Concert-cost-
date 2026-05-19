-- Weather Experience Tracking schema (mirrors MCP migration create_concert_weather_schema)

create type public.weather_condition as enum (
  'sunny',
  'rainy',
  'thunderstorm',
  'snow',
  'humid',
  'windy',
  'cloudy',
  'extreme_heat',
  'cold'
);

create type public.venue_exposure as enum (
  'indoor',
  'outdoor',
  'mixed'
);

create type public.overall_weather_effect as enum (
  'improved',
  'no_effect',
  'slightly_hurt',
  'ruined'
);

create type public.weather_data_source as enum (
  'manual',
  'openweather',
  'weatherapi',
  'visualcrossing'
);

create table public.concert_weather (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  concert_id uuid not null references public.concerts (id) on delete cascade,
  temperature numeric(5, 1),
  temperature_unit text not null default 'F' check (temperature_unit in ('F', 'C')),
  weather_condition public.weather_condition not null,
  indoor_or_outdoor public.venue_exposure not null,
  weather_severity_rating smallint not null check (weather_severity_rating between 1 and 10),
  comfort_level smallint not null check (comfort_level between 1 and 10),
  crowd_energy_impact smallint not null check (crowd_energy_impact between 1 and 10),
  mood_impact smallint not null check (mood_impact between 1 and 10),
  sound_quality_impact smallint not null check (sound_quality_impact between 1 and 10),
  overall_weather_effect public.overall_weather_effect not null,
  weather_notes text,
  data_source public.weather_data_source not null default 'manual',
  api_provider text,
  api_location_query text,
  api_fetched_at timestamptz,
  api_raw jsonb,
  is_manual_override boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint concert_weather_concert_id_unique unique (concert_id)
);

create index concert_weather_user_id_idx on public.concert_weather (user_id);
create index concert_weather_condition_idx on public.concert_weather (weather_condition);

create table public.weather_analytics (
  user_id uuid primary key references auth.users (id) on delete cascade,
  metrics jsonb not null default '{}',
  insights jsonb not null default '[]',
  computed_at timestamptz not null default now()
);

create or replace function public.set_concert_weather_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger concert_weather_updated_at
  before update on public.concert_weather
  for each row
  execute function public.set_concert_weather_updated_at();

alter table public.concert_weather enable row level security;
alter table public.weather_analytics enable row level security;

create policy "select_own_concert_weather"
  on public.concert_weather
  for select
  to authenticated
  using (user_id = auth.uid());

create policy "insert_own_concert_weather"
  on public.concert_weather
  for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.concerts c
      where c.id = concert_id and c.user_id = auth.uid()
    )
  );

create policy "update_own_concert_weather"
  on public.concert_weather
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "delete_own_concert_weather"
  on public.concert_weather
  for delete
  to authenticated
  using (user_id = auth.uid());

create policy "select_own_weather_analytics"
  on public.weather_analytics
  for select
  to authenticated
  using (user_id = auth.uid());

create policy "insert_own_weather_analytics"
  on public.weather_analytics
  for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "update_own_weather_analytics"
  on public.weather_analytics
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
