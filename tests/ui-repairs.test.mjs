import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { countLabel, listNameError, resolveListId } from "../src/lib/ui-state.ts";
import { swipeDirection, swipeQueue } from "../src/lib/swipe-queue.ts";

const ROOT = path.resolve(import.meta.dirname, "..");

test("DM-01: resolveListId prioritizes requested custom list ID and falls back safely", () => {
  const lists = [
    { id: "default-list", is_default: true },
    { id: "custom-movies", is_default: false },
    { id: "third-list", is_default: false },
  ];

  assert.equal(resolveListId(lists, "custom-movies"), "custom-movies");
  assert.equal(resolveListId(lists, undefined), "default-list");
  assert.equal(resolveListId(lists, "deleted-list-id"), "default-list");
  assert.equal(resolveListId([{ id: "only-one" }], undefined), "only-one");
});

test("DM-49: countLabel formats singular and plural units accurately", () => {
  assert.equal(countLabel(0, "item"), "0\u00a0items");
  assert.equal(countLabel(1, "item"), "1\u00a0item");
  assert.equal(countLabel(1, "member"), "1\u00a0member");
  assert.equal(countLabel(2, "member"), "2\u00a0members");
  assert.equal(countLabel(71, "title"), "71\u00a0titles");
});

test("DM-51: listNameError enforces blank, duplicate, and length rules", () => {
  const existing = [{ name: "Movies to watch" }, { name: "My Watchlist" }];
  assert.equal(listNameError("   ", existing), "Enter a list name.");
  assert.equal(listNameError("movies to watch", existing), "You already have a list with this name.");
  assert.equal(listNameError("X".repeat(81), existing), "Use up to 80 characters.");
  assert.equal(listNameError("Weekend Sci-Fi", existing), "");
});

test("DM-38: swipeDirection ignores cancelled or vertical drags", () => {
  assert.equal(swipeDirection(120, 10, true), null);
  assert.equal(swipeDirection(40, 5, false), null);
  assert.equal(swipeDirection(95, 130, false), null);
  assert.equal(swipeDirection(120, 20, false), "like");
  assert.equal(swipeDirection(-120, 20, false), "dislike");
});

test("DM-38: swipeQueue deduplicates, preserves failed mutations, and flushes cleanly", async () => {
  let fail = true;
  let stored = [];
  const sentIds = [];

  const q = swipeQueue(
    [],
    (items) => {
      stored = items;
    },
    async (batch) => {
      if (fail) throw new Error("network down");
      for (const item of batch) sentIds.push(item.id);
    }
  );

  for (let i = 1; i <= 71; i++) {
    const ok = q.accept({
      id: `dec-${i}`,
      mediaId: i,
      mediaType: "movie",
      title: `Movie ${i}`,
      posterPath: null,
      genreIds: [28],
      direction: i % 2 === 0 ? "like" : "dislike",
    });
    assert.equal(ok, true);
  }

  // Duplicate rejection
  assert.equal(
    q.accept({
      id: "dup",
      mediaId: 1,
      mediaType: "movie",
      title: "Movie 1",
      posterPath: null,
      genreIds: [28],
      direction: "like",
    }),
    false
  );

  await q.flush();
  assert.equal(q.status(), "failed");
  assert.equal(stored.length, 71);

  fail = false;
  await q.flush();
  assert.equal(q.status(), "idle");
  assert.equal(stored.length, 0);
  assert.equal(sentIds.length, 71);
});

test("Regression guards: hydration hook, fixed shell glass skip, and static chips", () => {
  const auth = fs.readFileSync(path.join(ROOT, "src/lib/auth-client.tsx"), "utf8");
  assert.match(auth, /useSyncExternalStore/);
  assert.match(auth, /useHydrated/);

  const topNav = fs.readFileSync(path.join(ROOT, "src/components/layout/top-nav.tsx"), "utf8");
  const bottomNav = fs.readFileSync(path.join(ROOT, "src/components/layout/bottom-nav.tsx"), "utf8");
  const search = fs.readFileSync(path.join(ROOT, "src/components/layout/global-search.tsx"), "utf8");
  assert.match(topNav, /<header[^>]*data-glass-skip/);
  assert.match(bottomNav, /<nav[\s\S]*data-glass-skip/);
  assert.match(search, /data-glass-skip[\s\S]*search-popup|search-popup[\s\S]*data-glass-skip/);

  const hero = fs.readFileSync(path.join(ROOT, "src/components/home/hero.tsx"), "utf8");
  assert.doesNotMatch(hero, /GlassBadge/);
});
