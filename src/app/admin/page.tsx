import { Suspense } from "react";
import { connection } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import {
  hasGeminiConfigured,
  hasSupabaseAdminConfigured,
  hasSupabaseAuthConfigured,
  hasTmdbConfigured,
} from "@/lib/env";
import {
  faBookmark,
  faChartColumn,
  faHeart,
  faMagnifyingGlass,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";
import { GlassCard } from "@/components/liquid-glass";
import { FaIcon } from "@/components/ui/fa-icon";
import { GlassPill } from "@/components/ui/glass-pill";
import { cn } from "@/lib/utils";

async function getAdminStats() {
  const dbConfigured = hasSupabaseAdminConfigured();
  if (!dbConfigured) {
    return {
      users: 0,
      swipes: 0,
      saves: 0,
      queries: [] as string[],
      dbHealthy: false,
    };
  }

  try {
    const [
      { count: usersCount, error: usersErr },
      { count: swipesCount },
      { count: savesCount },
      { data: recentQueries },
    ] = await Promise.all([
      supabaseAdmin
        .from("profiles")
        .select("*", { count: "exact", head: true }),
      supabaseAdmin
        .from("swipe_history")
        .select("*", { count: "exact", head: true }),
      supabaseAdmin
        .from("watchlist_items")
        .select("*", { count: "exact", head: true }),
      supabaseAdmin
        .from("platform_analytics")
        .select("query, created_at")
        .eq("event_type", "search")
        .order("created_at", { ascending: false })
        .limit(6),
    ]);

    return {
      users: usersCount || 0,
      swipes: swipesCount || 0,
      saves: savesCount || 0,
      queries: (recentQueries || []).map((q: any) => q.query).filter(Boolean),
      dbHealthy: !usersErr,
    };
  } catch (err) {
    console.error("[admin] Stats fetch failed:", err);
    return {
      users: 0,
      swipes: 0,
      saves: 0,
      queries: [] as string[],
      dbHealthy: false,
    };
  }
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 animate-pulse">
          <div className="h-24 rounded-3xl bg-surface border border-default" />
          <div className="h-24 rounded-3xl bg-surface border border-default" />
          <div className="h-24 rounded-3xl bg-surface border border-default" />
        </div>
      }
    >
      <AdminStatsLoader />
    </Suspense>
  );
}

async function AdminStatsLoader() {
  await connection();
  const stats = await getAdminStats();
  const tmdbOk = hasTmdbConfigured();
  const geminiOk = hasGeminiConfigured();
  const authOk = hasSupabaseAuthConfigured();

  const cards = [
    {
      label: "Total Members",
      value: stats.users,
      icon: faUsers,
      color: "text-default bg-subtle",
    },
    {
      label: "Total Swipes Logged",
      value: stats.swipes,
      icon: faHeart,
      color: "text-emerald-500 bg-emerald-500/10",
    },
    {
      label: "Saved Recommendations",
      value: stats.saves,
      icon: faBookmark,
      color: "text-amber-500 bg-amber-500/10",
    },
  ];

  const statusItems = [
    {
      label: "Vinext / Workers Runtime",
      ok: true,
      okText: "Operational",
      badText: "Offline",
    },
    {
      label: "Supabase Database",
      ok: stats.dbHealthy,
      okText: "Connected",
      badText: "Disconnected",
    },
    {
      label: "Supabase Google Auth",
      ok: authOk,
      okText: "Configured",
      badText: "Missing Keys",
    },
    {
      label: "TMDB Catalog API",
      ok: tmdbOk,
      okText: "Configured",
      badText: "Missing Key",
    },
    {
      label: "Gemini AI Engine",
      ok: geminiOk,
      okText: "Connected",
      badText: "Fallback Mode",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        {cards.map((card) => (
          <GlassCard
            key={card.label}
            material="clear"
            className="flex items-center justify-between p-5 sm:p-6 rounded-3xl"
          >
            <div className="space-y-1">
              <span className="text-xs font-medium text-muted">
                {card.label}
              </span>
              <p className="text-2xl sm:text-3xl font-bold text-default tracking-tight">
                {card.value}
              </p>
            </div>
            <GlassPill
              material="tinted"
              className={cn("h-11 w-11 rounded-2xl", card.color)}
            >
              <FaIcon icon={card.icon} className="h-4 w-4" />
            </GlassPill>
          </GlassCard>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        {/* Recent Search Queries */}
        <GlassCard material="clear" className="p-5 sm:p-6 rounded-3xl space-y-4">
          <h2 className="text-sm font-semibold text-muted flex items-center gap-1.5">
            <FaIcon icon={faMagnifyingGlass} className="h-3.5 w-3.5" /> Trending Search Queries
          </h2>
          {stats.queries.length > 0 ? (
            <div className="space-y-2">
              {stats.queries.map((q, idx) => (
                <GlassCard
                  key={idx}
                  material="clear"
                  tint={0.55}
                  className="flex items-center gap-3 p-3 rounded-xl text-xs text-soft"
                >
                  <span className="text-muted font-medium">#{idx + 1}</span>
                  <span className="text-default italic">&ldquo;{q}&rdquo;</span>
                </GlassCard>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted py-6 text-center">
              No search query logs yet.
            </p>
          )}
        </GlassCard>

        {/* System Status */}
        <GlassCard material="clear" className="p-5 sm:p-6 rounded-3xl space-y-4">
          <h2 className="text-sm font-semibold text-muted flex items-center gap-1.5">
            <FaIcon icon={faChartColumn} className="h-3.5 w-3.5" /> System Status
          </h2>
          <div className="space-y-3 text-xs text-soft">
            {statusItems.map((item, idx) => (
              <div
                key={item.label}
                className={cn(
                  "flex justify-between items-center py-2",
                  idx < statusItems.length - 1 && "border-b border-default"
                )}
              >
                <span>{item.label}</span>
                <span
                  className={cn(
                    "flex items-center gap-1.5 font-medium",
                    item.ok ? "text-emerald-500" : "text-amber-500"
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      item.ok ? "bg-emerald-500" : "bg-amber-500"
                    )}
                  />
                  {item.ok ? item.okText : item.badText}
                </span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
