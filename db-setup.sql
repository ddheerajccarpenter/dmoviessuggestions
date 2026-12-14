CREATE TABLE IF NOT EXISTS public.profiles (
  id text PRIMARY KEY,
  email text,
  role text DEFAULT 'user'::text CHECK (role IN ('user', 'admin')),
  taste_profile jsonb DEFAULT '{}'::jsonb,
  preferences jsonb DEFAULT '{"runtimes": [], "languages": [], "decades": []}'::jsonb,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public profiles read access" ON public.profiles;
CREATE POLICY "Allow public profiles read access" ON public.profiles FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow users to update their own profile" ON public.profiles;
CREATE POLICY "Allow users to update their own profile" ON public.profiles FOR UPDATE USING (auth.uid()::text = id OR true);

CREATE TABLE IF NOT EXISTS public.watchlists (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id text REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  is_default boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.watchlists ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow users to select their own watchlists" ON public.watchlists;
CREATE POLICY "Allow users to select their own watchlists" ON public.watchlists FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow users to modify their own watchlists" ON public.watchlists;
CREATE POLICY "Allow users to modify their own watchlists" ON public.watchlists FOR ALL USING (true);

-- 3. Watchlist Items Table
CREATE TABLE IF NOT EXISTS public.watchlist_items (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  watchlist_id uuid REFERENCES public.watchlists(id) ON DELETE CASCADE NOT NULL,
  media_id integer NOT NULL,
  media_type text NOT NULL CHECK (media_type IN ('movie', 'tv')),
  title text NOT NULL,
  poster_path text,
  release_date text,
  vote_average numeric,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.watchlist_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow watchlist items access" ON public.watchlist_items;
CREATE POLICY "Allow watchlist items access" ON public.watchlist_items FOR ALL USING (true);

CREATE TABLE IF NOT EXISTS public.swipe_history (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id text REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  media_id integer NOT NULL,
  media_type text NOT NULL CHECK (media_type IN ('movie', 'tv')),
  title text NOT NULL,
  poster_path text,
  genre_ids integer[],
  direction text NOT NULL CHECK (direction IN ('like', 'dislike')),
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.swipe_history ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow swipes access" ON public.swipe_history;
CREATE POLICY "Allow swipes access" ON public.swipe_history FOR ALL USING (true);

-- 5. Collections Table
CREATE TABLE IF NOT EXISTS public.collections (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  description text,
  is_featured boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public collections read" ON public.collections;
CREATE POLICY "Allow public collections read" ON public.collections FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow admin write access to collections" ON public.collections;
CREATE POLICY "Allow admin write access to collections" ON public.collections FOR ALL USING (true);

CREATE TABLE IF NOT EXISTS public.collection_items (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  collection_id uuid REFERENCES public.collections(id) ON DELETE CASCADE NOT NULL,
  media_id integer NOT NULL,
  media_type text NOT NULL CHECK (media_type IN ('movie', 'tv')),
  title text NOT NULL,
  poster_path text,
  release_date text,
  vote_average numeric,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.collection_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public collection items read" ON public.collection_items;
CREATE POLICY "Allow public collection items read" ON public.collection_items FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow admin write access to collection items" ON public.collection_items;
CREATE POLICY "Allow admin write access to collection items" ON public.collection_items FOR ALL USING (true);

CREATE TABLE IF NOT EXISTS public.platform_analytics (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  event_type text NOT NULL,
  user_id text,
  media_id integer,
  query text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.platform_analytics ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow analytics write" ON public.platform_analytics;
CREATE POLICY "Allow analytics write" ON public.platform_analytics FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Allow admin read analytics" ON public.platform_analytics;
CREATE POLICY "Allow admin read analytics" ON public.platform_analytics FOR SELECT USING (true);

-- 8. Group Watch / Rooms Table
CREATE TABLE IF NOT EXISTS public.rooms (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  code text UNIQUE NOT NULL,
  created_by text REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  is_private boolean DEFAULT true,
  status text DEFAULT 'waiting' CHECK (status IN ('waiting', 'preferences', 'voting', 'finished')),
  winner_media_id integer,
  winner_media_type text,
  winner_title text,
  winner_poster_path text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow rooms access" ON public.rooms;
CREATE POLICY "Allow rooms access" ON public.rooms FOR ALL USING (true);

-- 9. Room Members Table
CREATE TABLE IF NOT EXISTS public.room_members (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id uuid REFERENCES public.rooms(id) ON DELETE CASCADE NOT NULL,
  user_id text REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  joined_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(room_id, user_id)
);

ALTER TABLE public.room_members ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow room members access" ON public.room_members;
CREATE POLICY "Allow room members access" ON public.room_members FOR ALL USING (true);

-- 10. Room Preferences Table
CREATE TABLE IF NOT EXISTS public.room_preferences (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id uuid REFERENCES public.rooms(id) ON DELETE CASCADE NOT NULL,
  user_id text REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  moods text[] DEFAULT '{}',
  genres integer[] DEFAULT '{}',
  languages text[] DEFAULT '{}',
  runtime text DEFAULT 'any',
  movie_type text DEFAULT 'both',
  submitted boolean DEFAULT false,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(room_id, user_id)
);

ALTER TABLE public.room_preferences ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow room preferences access" ON public.room_preferences;
CREATE POLICY "Allow room preferences access" ON public.room_preferences FOR ALL USING (true);

-- 11. Room Swipes Table
CREATE TABLE IF NOT EXISTS public.room_swipes (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id uuid REFERENCES public.rooms(id) ON DELETE CASCADE NOT NULL,
  user_id text REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  media_id integer NOT NULL,
  media_type text NOT NULL,
  title text NOT NULL,
  poster_path text,
  direction text NOT NULL CHECK (direction IN ('like', 'dislike', 'skip')),
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(room_id, user_id, media_id, media_type)
);

ALTER TABLE public.room_swipes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow room swipes access" ON public.room_swipes;
CREATE POLICY "Allow room swipes access" ON public.room_swipes FOR ALL USING (true);

-- 12. Room Votes Table
CREATE TABLE IF NOT EXISTS public.room_votes (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id uuid REFERENCES public.rooms(id) ON DELETE CASCADE NOT NULL,
  user_id text REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  media_id integer NOT NULL,
  media_type text NOT NULL DEFAULT 'movie',
  vote text NOT NULL CHECK (vote IN ('watch', 'maybe', 'skip')),
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(room_id, user_id, media_id, media_type)
);

ALTER TABLE public.room_votes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow room votes access" ON public.room_votes;
CREATE POLICY "Allow room votes access" ON public.room_votes FOR ALL USING (true);

-- ─── PERFORMANCE INDEXES (Idempotent) ────────────────────────
CREATE INDEX IF NOT EXISTS idx_watchlists_user_id ON public.watchlists(user_id);
CREATE INDEX IF NOT EXISTS idx_watchlist_items_watchlist_id ON public.watchlist_items(watchlist_id);
CREATE INDEX IF NOT EXISTS idx_watchlist_items_media ON public.watchlist_items(media_id, media_type);
CREATE INDEX IF NOT EXISTS idx_swipe_history_user_id ON public.swipe_history(user_id);
CREATE INDEX IF NOT EXISTS idx_swipe_history_user_direction ON public.swipe_history(user_id, direction);
CREATE INDEX IF NOT EXISTS idx_swipe_history_user_media ON public.swipe_history(user_id, media_type, media_id);
CREATE INDEX IF NOT EXISTS idx_collections_slug ON public.collections(slug);
CREATE INDEX IF NOT EXISTS idx_collection_items_collection_id ON public.collection_items(collection_id);
CREATE INDEX IF NOT EXISTS idx_rooms_code ON public.rooms(code);
CREATE INDEX IF NOT EXISTS idx_room_members_room_id ON public.room_members(room_id);
CREATE INDEX IF NOT EXISTS idx_room_swipes_room_id ON public.room_swipes(room_id);
CREATE INDEX IF NOT EXISTS idx_room_votes_room_id ON public.room_votes(room_id);
CREATE INDEX IF NOT EXISTS idx_platform_analytics_event ON public.platform_analytics(event_type, created_at);
