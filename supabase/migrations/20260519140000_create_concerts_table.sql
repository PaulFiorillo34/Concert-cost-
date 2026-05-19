create table public.concerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  concert_name text not null,
  artist text not null,
  venue text not null,
  city text not null,
  state text not null,
  concert_date date not null,
  distance_from_home numeric(6, 1) not null default 0,
  hours_at_event numeric(4, 1) not null default 1 check (hours_at_event > 0),
  ticket_cost numeric(10, 2) not null default 0,
  ticket_fees numeric(10, 2) not null default 0,
  parking_cost numeric(10, 2) not null default 0,
  food_drink_cost numeric(10, 2) not null default 0,
  merchandise_cost numeric(10, 2) not null default 0,
  lodging_cost numeric(10, 2) not null default 0,
  travel_cost numeric(10, 2) not null default 0,
  other_cost numeric(10, 2) not null default 0,
  fun_rating smallint not null check (fun_rating between 1 and 10),
  notes text,
  created_at timestamptz not null default now()
);

alter table public.concerts enable row level security;

create policy "select_own_concerts"
  on public.concerts
  for select
  to authenticated
  using (user_id = auth.uid());

create policy "insert_own_concerts"
  on public.concerts
  for insert
  to authenticated
  with check (user_id = auth.uid());
