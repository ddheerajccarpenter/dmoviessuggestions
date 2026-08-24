create table if not exists public.profiles (
  id text primary key,
  email text,
  role text default 'user'::text check (role in ('user', 'admin')),
  taste_profile jsonb default '{}'::jsonb,
  preferences jsonb default '{"runtimes": [], "languages": [], "decades": []}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.profiles enable row level security;
create policy "Allow public profiles read access" on public.profiles for select using (true);
create policy "Allow users to update their own profile" on public.profiles for update using (auth.uid() = id OR true);

create table if not exists public.watchlists (
  id uuid default gen_random_uuid() primary key,
  user_id text references public.profiles(id) on delete cascade not null,
  name text not null,
  is_default boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.watchlists enable row level security;
create policy "Allow users to select their own watchlists" on public.watchlists for select using (true);
create policy "Allow users to modify their own watchlists" on public.watchlists for all using (true);

create table if not exists public.watchlist_items (
  id uuid default gen_random_uuid() primary key,
  watchlist_id uuid references public.watchlists(id) on delete cascade not null,
  media_id integer not null,
  media_type text not null check (media_type in ('movie', 'tv')),
  title text not null,
  poster_path text,
  release_date text,
  vote_average numeric,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.watchlist_items enable row level security;
create policy "Allow watchlist items access" on public.watchlist_items for all using (true);

create table if not exists public.swipe_history (
  id uuid default gen_random_uuid() primary key,
  user_id text references public.profiles(id) on delete cascade not null,
  media_id integer not null,
  media_type text not null check (media_type in ('movie', 'tv')),
  title text not null,
  poster_path text,
  genre_ids integer[],
  direction text not null check (direction in ('like', 'dislike')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.swipe_history enable row level security;
create policy "Allow swipes access" on public.swipe_history for all using (true);

create table if not exists public.collections (
  id uuid default gen_random_uuid() primary key,
  slug text unique not null,
  name text not null,
  description text,
  is_featured boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.collections enable row level security;
create policy "Allow public collections read" on public.collections for select using (true);
create policy "Allow admin write access to collections" on public.collections for all using (true);

create table if not exists public.collection_items (
  id uuid default gen_random_uuid() primary key,
  collection_id uuid references public.collections(id) on delete cascade not null,
  media_id integer not null,
  media_type text not null check (media_type in ('movie', 'tv')),
  title text not null,
  poster_path text,
  release_date text,
  vote_average numeric,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.collection_items enable row level security;
create policy "Allow public collection items read" on public.collection_items for select using (true);
create policy "Allow admin write access to collection items" on public.collection_items for all using (true);

create table if not exists public.platform_analytics (
  id uuid default gen_random_uuid() primary key,
  event_type text not null,
  user_id text,
  media_id integer,
  query text,
  metadata jsonb default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.platform_analytics enable row level security;
create policy "Allow analytics write" on public.platform_analytics for insert with check (true);
create policy "Allow admin read analytics" on public.platform_analytics for select using (true);

create table if not exists public.rooms (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  code text unique not null,
  created_by text references public.profiles(id) on delete cascade not null,
  is_private boolean default true,
  status text default 'waiting' check (status in ('waiting', 'preferences', 'voting', 'finished')),
  winner_media_id integer,
  winner_media_type text,
  winner_title text,
  winner_poster_path text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.rooms enable row level security;
create policy "Allow rooms access" on public.rooms for all using (true);

create table if not exists public.room_members (
  id uuid default gen_random_uuid() primary key,
  room_id uuid references public.rooms(id) on delete cascade not null,
  user_id text references public.profiles(id) on delete cascade not null,
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(room_id, user_id)
);

alter table public.room_members enable row level security;
create policy "Allow room members access" on public.room_members for all using (true);

create table if not exists public.room_preferences (
  id uuid default gen_random_uuid() primary key,
  room_id uuid references public.rooms(id) on delete cascade not null,
  user_id text references public.profiles(id) on delete cascade not null,
  moods text[] default '{}',
  genres integer[] default '{}',
  languages text[] default '{}',
  runtime text default 'any',
  movie_type text default 'both',
  submitted boolean default false,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(room_id, user_id)
);

alter table public.room_preferences enable row level security;
create policy "Allow room preferences access" on public.room_preferences for all using (true);

create table if not exists public.room_swipes (
  id uuid default gen_random_uuid() primary key,
  room_id uuid references public.rooms(id) on delete cascade not null,
  user_id text references public.profiles(id) on delete cascade not null,
  media_id integer not null,
  media_type text not null,
  title text not null,
  poster_path text,
  direction text not null check (direction in ('like', 'dislike', 'skip')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(room_id, user_id, media_id)
);

alter table public.room_swipes enable row level security;
create policy "Allow room swipes access" on public.room_swipes for all using (true);

create table if not exists public.room_votes (
  id uuid default gen_random_uuid() primary key,
  room_id uuid references public.rooms(id) on delete cascade not null,
  user_id text references public.profiles(id) on delete cascade not null,
  media_id integer not null,
  vote text not null check (vote in ('watch', 'maybe', 'skip')),
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(room_id, user_id, media_id)
);

alter table public.room_votes enable row level security;
create policy "Allow room votes access" on public.room_votes for all using (true);
