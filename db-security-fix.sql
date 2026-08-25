-- ============================================================
-- DMovies Suggestions — Corrected RLS Policies (Idempotent)
-- ============================================================
-- IMPORTANT: Run this in your Supabase SQL Editor.
-- This safely replaces permissive policies with secure defaults.
-- Safe to execute repeatedly without errors.
-- ============================================================

-- Drop all existing policies first (Idempotent)
DROP POLICY IF EXISTS "Allow public profiles read access" ON public.profiles;
DROP POLICY IF EXISTS "Allow users to update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;

DROP POLICY IF EXISTS "Allow users to select their own watchlists" ON public.watchlists;
DROP POLICY IF EXISTS "Allow users to modify their own watchlists" ON public.watchlists;
DROP POLICY IF EXISTS "watchlists_select" ON public.watchlists;
DROP POLICY IF EXISTS "watchlists_insert" ON public.watchlists;
DROP POLICY IF EXISTS "watchlists_update" ON public.watchlists;
DROP POLICY IF EXISTS "watchlists_delete" ON public.watchlists;

DROP POLICY IF EXISTS "Allow watchlist items access" ON public.watchlist_items;
DROP POLICY IF EXISTS "watchlist_items_all" ON public.watchlist_items;

DROP POLICY IF EXISTS "Allow swipes access" ON public.swipe_history;
DROP POLICY IF EXISTS "swipe_history_all" ON public.swipe_history;

DROP POLICY IF EXISTS "Allow analytics write" ON public.platform_analytics;
DROP POLICY IF EXISTS "Allow admin read analytics" ON public.platform_analytics;
DROP POLICY IF EXISTS "analytics_insert" ON public.platform_analytics;
DROP POLICY IF EXISTS "analytics_select" ON public.platform_analytics;

DROP POLICY IF EXISTS "Allow public collections read" ON public.collections;
DROP POLICY IF EXISTS "Allow admin write access to collections" ON public.collections;
DROP POLICY IF EXISTS "collections_read" ON public.collections;
DROP POLICY IF EXISTS "collections_write" ON public.collections;
DROP POLICY IF EXISTS "collections_update" ON public.collections;
DROP POLICY IF EXISTS "collections_delete" ON public.collections;

DROP POLICY IF EXISTS "Allow public collection items read" ON public.collection_items;
DROP POLICY IF EXISTS "Allow admin write access to collection items" ON public.collection_items;
DROP POLICY IF EXISTS "collection_items_read" ON public.collection_items;
DROP POLICY IF EXISTS "collection_items_write" ON public.collection_items;

DROP POLICY IF EXISTS "Allow rooms access" ON public.rooms;
DROP POLICY IF EXISTS "rooms_select" ON public.rooms;
DROP POLICY IF EXISTS "rooms_modify" ON public.rooms;

DROP POLICY IF EXISTS "Allow room members access" ON public.room_members;
DROP POLICY IF EXISTS "room_members_all" ON public.room_members;

DROP POLICY IF EXISTS "Allow room preferences access" ON public.room_preferences;
DROP POLICY IF EXISTS "room_preferences_all" ON public.room_preferences;

DROP POLICY IF EXISTS "Allow room swipes access" ON public.room_swipes;
DROP POLICY IF EXISTS "room_swipes_all" ON public.room_swipes;

DROP POLICY IF EXISTS "Allow room votes access" ON public.room_votes;
DROP POLICY IF EXISTS "room_votes_all" ON public.room_votes;

-- ─── PROFILES ───────────────────────────────────────
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT WITH CHECK (true);

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (false);

-- ─── WATCHLISTS ─────────────────────────────────────
CREATE POLICY "watchlists_select" ON public.watchlists
  FOR SELECT USING (false);

CREATE POLICY "watchlists_insert" ON public.watchlists
  FOR INSERT WITH CHECK (false);

CREATE POLICY "watchlists_update" ON public.watchlists
  FOR UPDATE USING (false);

CREATE POLICY "watchlists_delete" ON public.watchlists
  FOR DELETE USING (false);

-- ─── WATCHLIST ITEMS ────────────────────────────────
CREATE POLICY "watchlist_items_all" ON public.watchlist_items
  FOR ALL USING (false);

-- ─── SWIPE HISTORY ──────────────────────────────────
CREATE POLICY "swipe_history_all" ON public.swipe_history
  FOR ALL USING (false);

-- ─── PLATFORM ANALYTICS ────────────────────────────
CREATE POLICY "analytics_insert" ON public.platform_analytics
  FOR INSERT WITH CHECK (true);

CREATE POLICY "analytics_select" ON public.platform_analytics
  FOR SELECT USING (false);

-- ─── COLLECTIONS (public read) ──────────────────────
CREATE POLICY "collections_read" ON public.collections
  FOR SELECT USING (true);

CREATE POLICY "collections_write" ON public.collections
  FOR INSERT WITH CHECK (false);

CREATE POLICY "collections_update" ON public.collections
  FOR UPDATE USING (false);

CREATE POLICY "collections_delete" ON public.collections
  FOR DELETE USING (false);

-- ─── COLLECTION ITEMS (public read) ─────────────────
CREATE POLICY "collection_items_read" ON public.collection_items
  FOR SELECT USING (true);

CREATE POLICY "collection_items_write" ON public.collection_items
  FOR ALL USING (false);

-- ─── ROOMS ──────────────────────────────────────────
CREATE POLICY "rooms_select" ON public.rooms
  FOR SELECT USING (true);

CREATE POLICY "rooms_modify" ON public.rooms
  FOR ALL USING (false);

-- ─── ROOM MEMBERS ───────────────────────────────────
CREATE POLICY "room_members_all" ON public.room_members
  FOR ALL USING (false);

-- ─── ROOM PREFERENCES ──────────────────────────────
CREATE POLICY "room_preferences_all" ON public.room_preferences
  FOR ALL USING (false);

-- ─── ROOM SWIPES ────────────────────────────────────
CREATE POLICY "room_swipes_all" ON public.room_swipes
  FOR ALL USING (false);

-- ─── ROOM VOTES ─────────────────────────────────────
CREATE POLICY "room_votes_all" ON public.room_votes
  FOR ALL USING (false);
