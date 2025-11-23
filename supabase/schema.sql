-- Enable required extensions
create extension if not exists "uuid-ossp";

-- Events table
create table if not exists public.events (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  date timestamptz not null,
  location text not null default 'Honkbalclub Neptunus',
  max_capacity integer not null default 30,
  price_per_person numeric(10,2) not null default 100.00,
  deposit_amount numeric(10,2) not null default 50.00,
  menu_items jsonb not null default '[]'::jsonb,
  is_published boolean not null default false,
  image_url text,
  created_at timestamptz not null default timezone('utc', now())
);

comment on column public.events.menu_items is 'Structured JSON list of menu courses';

-- Bookings table
create table if not exists public.bookings (
  id uuid primary key default uuid_generate_v4(),
  event_id uuid not null references public.events(id) on delete cascade,
  main_guest_name text not null,
  main_guest_email text not null,
  main_guest_phone text not null,
  status text not null check (status in ('pending_payment', 'paid', 'cancelled')),
  payment_link_id text,
  created_at timestamptz not null default timezone('utc', now())
);

-- Guests table
create table if not exists public.guests (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  full_name text not null,
  dietary_preference text not null check (dietary_preference in ('Everything', 'Vegetarian')),
  allergy_notes text
);

-- Row Level Security
alter table public.events enable row level security;
alter table public.bookings enable row level security;
alter table public.guests enable row level security;

-- Policies: temporary public access for admin operations
-- TODO: Replace with authenticated admin-only policies when auth is implemented

-- Events: full access for admin operations
create policy "Public read events" on public.events
  for select
  using (true);

create policy "Public insert events" on public.events
  for insert
  with check (true);

create policy "Public update events" on public.events
  for update
  using (true)
  with check (true);

create policy "Public delete events" on public.events
  for delete
  using (true);

-- Bookings: full access for admin operations
create policy "Public read bookings" on public.bookings
  for select
  using (true);

create policy "Public insert bookings" on public.bookings
  for insert
  with check (true);

create policy "Public update bookings" on public.bookings
  for update
  using (true)
  with check (true);

create policy "Public delete bookings" on public.bookings
  for delete
  using (true);

-- Guests: full access for admin operations
create policy "Public read guests" on public.guests
  for select
  using (true);

create policy "Public insert guests" on public.guests
  for insert
  with check (true);

create policy "Public update guests" on public.guests
  for update
  using (true)
  with check (true);

create policy "Public delete guests" on public.guests
  for delete
  using (true);

