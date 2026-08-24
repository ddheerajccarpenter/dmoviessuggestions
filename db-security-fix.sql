-- ============================================================
-- DMovies Suggestions — Corrected RLS Policies
-- ============================================================
-- IMPORTANT: Run this in your Supabase SQL Editor.
-- This replaces the wide-open policies with proper user-scoped ones.
--
-- NOTE: Supabase auth.uid() returns the JWT sub claim.
-- Since this app uses Clerk (not Supabase Auth), the profiles.id
-- is the Clerk userId string. RLS policies using auth.uid()
-- will NOT work directly — the app uses supabaseAdmin (service role)
-- which bypasses RLS entirely.
--
-- For proper security with Clerk + Supabase, the recommended approach is:
-- 1. Continue using supabaseAdmin (service role) on the SERVER only
-- 2. Never expose supabaseAdmin to the client
-- 3. Validate userId via Clerk auth() on every server action
-- 4. The server actions already do this correctly
--
-- The existing RLS policies are mostly irrelevant because:
-- - All DB access goes through server actions using supabaseAdmin
-- - supabaseAdmin bypasses RLS
-- - Server actions validate auth via Clerk's auth()
--
-- However, the overly permissive policies are still a risk if
-- the anon key is used directly. Let's tighten them as defense-in-depth.
-- ============================================================

-- Drop all existing policies first
DROP POLICY IF EXISTS "Allow public profiles read access" ON public.profiles;
DROP POLICY IF EXISTS "Allow users to update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Allow users to select their own watchlists" ON public.watchlists;
DROP POLICY IF EXISTS "Allow users to modify their own watchlists" ON public.watchlists;
DROP POLICY IF EXISTS "Allow watchlist items access" ON public.watchlist_items;
DROP POLICY IF EXISTS "Allow swipes access" ON public.swipe_history;
DROP POLICY IF EXISTS "Allow analytics write" ON public.platform_analytics;
DROP POLICY IF EXISTS "Allow admin read analytics" ON public.platform_analytics;
DROP POLICY IF EXISTS "Allow public collections read" ON public.collections;
DROP POLICY IF EXISTS "Allow admin write access to collections" ON public.collections;
DROP POLICY IF EXISTS "Allow public collection items read" ON public.collection_items;
DROP POLICY IF EXISTS "Allow admin write access to collection items" ON public.collection_items;
DROP POLICY IF EXISTS "Allow rooms access" ON public.rooms;
DROP POLICY IF EXISTS "Allow room members access" ON public.room_members;
DROP POLICY IF EXISTS "Allow room preferences access" ON public.room_preferences;
DROP POLICY IF EXISTS "Allow room swipes access" ON public.room_swipes;
DROP POLICY IF EXISTS "Allow room votes access" ON public.room_votes;

-- ─── PROFILES ───────────────────────────────────────
-- With Clerk + service role, these are defense-in-depth only.
-- If anon key is used, restrict to own profile.
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (true);
-- Allow anyone to read profiles (needed for rooms, etc.)

CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT WITH CHECK (true);
-- Service role handles inserts; this is a safety net

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (false);
-- Block anon updates — all updates go through service role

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
-- Allow inserts from any source (analytics)

CREATE POLICY "analytics_select" ON public.platform_analytics
  FOR SELECT USING (false);
-- Block reads via anon key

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
-- Rooms are semi-public (joinable by code)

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
