-- ============================================================
-- DMovies Suggestions — Full Idempotent Schema + RLS Policies
-- ============================================================
-- Safe for fresh Supabase projects and repeated runs.
-- Run in Supabase Dashboard -> SQL Editor, or via:
--   supabase db query --remote -f db-setup.sql
-- ============================================================

-- ─── 1. TABLES (Dependency Order) ────────────────────────────

-- 1. Profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id text PRIMARY KEY,
  email text,
  role text DEFAULT 'user'::text CHECK (role IN ('user', 'admin')),
  taste_profile jsonb DEFAULT '{}'::jsonb,
  preferences jsonb DEFAULT '{"runtimes": [], "languages": [], "decades": []}'::jsonb,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Watchlists
CREATE TABLE IF NOT EXISTS public.watchlists (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id text REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  is_default boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Watchlist Items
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

-- 4. Swipe History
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

-- 5. Curated Collections
CREATE TABLE IF NOT EXISTS public.collections (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  description text,
  is_featured boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Collection Items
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

-- 7. Platform Analytics (written server-side via service_role)
CREATE TABLE IF NOT EXISTS public.platform_analytics (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  event_type text NOT NULL,
  user_id text,
  media_id integer,
  query text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 8. Group Watch / Rooms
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

-- 9. Room Members
CREATE TABLE IF NOT EXISTS public.room_members (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id uuid REFERENCES public.rooms(id) ON DELETE CASCADE NOT NULL,
  user_id text REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  joined_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(room_id, user_id)
);

-- 10. Room Preferences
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

-- 11. Room Swipes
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

-- 12. Room Votes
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

-- ─── 2. ROW LEVEL SECURITY & POLICIES ────────────────────────
-- Created after all tables exist so cross-table policy subqueries succeed.

-- Profiles RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public profiles read access" ON public.profiles;
DROP POLICY IF EXISTS "Allow users to update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;

CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT TO authenticated
  USING ((select auth.uid())::text = id);

CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid())::text = id);

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated
  USING ((select auth.uid())::text = id)
  WITH CHECK ((select auth.uid())::text = id);

-- Watchlists RLS
ALTER TABLE public.watchlists ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow users to select their own watchlists" ON public.watchlists;
DROP POLICY IF EXISTS "Allow users to modify their own watchlists" ON public.watchlists;
DROP POLICY IF EXISTS "watchlists_select" ON public.watchlists;
DROP POLICY IF EXISTS "watchlists_insert" ON public.watchlists;
DROP POLICY IF EXISTS "watchlists_update" ON public.watchlists;
DROP POLICY IF EXISTS "watchlists_delete" ON public.watchlists;
DROP POLICY IF EXISTS "watchlists_own_select" ON public.watchlists;
DROP POLICY IF EXISTS "watchlists_own_insert" ON public.watchlists;
DROP POLICY IF EXISTS "watchlists_own_update" ON public.watchlists;
DROP POLICY IF EXISTS "watchlists_own_delete" ON public.watchlists;

CREATE POLICY "watchlists_own_select" ON public.watchlists
  FOR SELECT TO authenticated
  USING ((select auth.uid())::text = user_id);

CREATE POLICY "watchlists_own_insert" ON public.watchlists
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid())::text = user_id);

CREATE POLICY "watchlists_own_update" ON public.watchlists
  FOR UPDATE TO authenticated
  USING ((select auth.uid())::text = user_id)
  WITH CHECK ((select auth.uid())::text = user_id);

CREATE POLICY "watchlists_own_delete" ON public.watchlists
  FOR DELETE TO authenticated
  USING ((select auth.uid())::text = user_id);

-- Watchlist Items RLS
ALTER TABLE public.watchlist_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow watchlist items access" ON public.watchlist_items;
DROP POLICY IF EXISTS "watchlist_items_all" ON public.watchlist_items;
DROP POLICY IF EXISTS "watchlist_items_own" ON public.watchlist_items;

CREATE POLICY "watchlist_items_own" ON public.watchlist_items
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.watchlists w
      WHERE w.id = public.watchlist_items.watchlist_id
        AND w.user_id = (select auth.uid())::text
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.watchlists w
      WHERE w.id = public.watchlist_items.watchlist_id
        AND w.user_id = (select auth.uid())::text
    )
  );

-- Swipe History RLS
ALTER TABLE public.swipe_history ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow swipes access" ON public.swipe_history;
DROP POLICY IF EXISTS "swipe_history_all" ON public.swipe_history;
DROP POLICY IF EXISTS "swipe_history_own" ON public.swipe_history;

CREATE POLICY "swipe_history_own" ON public.swipe_history
  FOR ALL TO authenticated
  USING ((select auth.uid())::text = user_id)
  WITH CHECK ((select auth.uid())::text = user_id);

-- Collections RLS (public read; writes via service_role in admin actions)
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public collections read" ON public.collections;
DROP POLICY IF EXISTS "Allow admin write access to collections" ON public.collections;
DROP POLICY IF EXISTS "collections_read" ON public.collections;
DROP POLICY IF EXISTS "collections_write" ON public.collections;
DROP POLICY IF EXISTS "collections_update" ON public.collections;
DROP POLICY IF EXISTS "collections_delete" ON public.collections;

CREATE POLICY "collections_read" ON public.collections
  FOR SELECT TO anon, authenticated
  USING (true);

-- Collection Items RLS (public read; writes via service_role in admin actions)
ALTER TABLE public.collection_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public collection items read" ON public.collection_items;
DROP POLICY IF EXISTS "Allow admin write access to collection items" ON public.collection_items;
DROP POLICY IF EXISTS "collection_items_read" ON public.collection_items;
DROP POLICY IF EXISTS "collection_items_write" ON public.collection_items;

CREATE POLICY "collection_items_read" ON public.collection_items
  FOR SELECT TO anon, authenticated
  USING (true);

-- Platform Analytics RLS (server-side service_role only)
ALTER TABLE public.platform_analytics ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow analytics write" ON public.platform_analytics;
DROP POLICY IF EXISTS "Allow admin read analytics" ON public.platform_analytics;
DROP POLICY IF EXISTS "analytics_insert" ON public.platform_analytics;
DROP POLICY IF EXISTS "analytics_select" ON public.platform_analytics;

-- Rooms RLS
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow rooms access" ON public.rooms;
DROP POLICY IF EXISTS "rooms_select" ON public.rooms;
DROP POLICY IF EXISTS "rooms_modify" ON public.rooms;
DROP POLICY IF EXISTS "rooms_member_select" ON public.rooms;

CREATE POLICY "rooms_member_select" ON public.rooms
  FOR SELECT TO authenticated
  USING (
    created_by = (select auth.uid())::text
    OR EXISTS (
      SELECT 1 FROM public.room_members rm
      WHERE rm.room_id = public.rooms.id
        AND rm.user_id = (select auth.uid())::text
    )
  );

-- Room Members RLS
ALTER TABLE public.room_members ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow room members access" ON public.room_members;
DROP POLICY IF EXISTS "room_members_all" ON public.room_members;
DROP POLICY IF EXISTS "room_members_select_own" ON public.room_members;

CREATE POLICY "room_members_select_own" ON public.room_members
  FOR SELECT TO authenticated
  USING (user_id = (select auth.uid())::text);

-- Room Preferences RLS
ALTER TABLE public.room_preferences ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow room preferences access" ON public.room_preferences;
DROP POLICY IF EXISTS "room_preferences_all" ON public.room_preferences;
DROP POLICY IF EXISTS "room_preferences_own" ON public.room_preferences;

CREATE POLICY "room_preferences_own" ON public.room_preferences
  FOR ALL TO authenticated
  USING ((select auth.uid())::text = user_id)
  WITH CHECK ((select auth.uid())::text = user_id);

-- Room Swipes RLS
ALTER TABLE public.room_swipes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow room swipes access" ON public.room_swipes;
DROP POLICY IF EXISTS "room_swipes_all" ON public.room_swipes;
DROP POLICY IF EXISTS "room_swipes_own" ON public.room_swipes;

CREATE POLICY "room_swipes_own" ON public.room_swipes
  FOR ALL TO authenticated
  USING ((select auth.uid())::text = user_id)
  WITH CHECK ((select auth.uid())::text = user_id);

-- Room Votes RLS
ALTER TABLE public.room_votes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow room votes access" ON public.room_votes;
DROP POLICY IF EXISTS "room_votes_all" ON public.room_votes;
DROP POLICY IF EXISTS "room_votes_own" ON public.room_votes;

CREATE POLICY "room_votes_own" ON public.room_votes
  FOR ALL TO authenticated
  USING ((select auth.uid())::text = user_id)
  WITH CHECK ((select auth.uid())::text = user_id);

-- ─── 3. PERFORMANCE INDEXES ──────────────────────────────────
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
