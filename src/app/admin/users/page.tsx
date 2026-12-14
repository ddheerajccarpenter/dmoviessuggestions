import { Suspense } from "react";
import { connection } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { faShieldHalved, faUserCheck } from "@fortawesome/free-solid-svg-icons";
import { UserCheck } from "./user-check";
import { GlassCard } from "@/components/liquid-glass";
import { FaIcon } from "@/components/ui/fa-icon";
import { GlassPill } from "@/components/ui/glass-pill";

async function getUsers() {
  try {
    const { data } = await supabaseAdmin
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    return data || [];
  } catch (err) {
    console.error("[admin] Failed to fetch users", err);
    return [];
  }
}

export default function AdminUsersPage() {
  return (
    <Suspense
      fallback={
        <div className="h-40 rounded-3xl bg-surface border border-default animate-pulse" />
      }
    >
      <UsersLoader />
    </Suspense>
  );
}

async function UsersLoader() {
  await connection();
  const users = await getUsers();

  return (
    <GlassCard material="clear" className="rounded-3xl overflow-hidden">
      <div className="p-5 border-b border-default flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-default">
            Registered Members
          </h2>
          <p className="text-xs text-muted">
            Manage roles and permissions for all users.
          </p>
        </div>
        <GlassPill material="clear" tint={0.6} className="gap-1.5 text-xs text-muted font-medium px-3 py-1.5">
          <FaIcon icon={faUserCheck} className="h-3.5 w-3.5 text-accent" />
          <span>{users.length} Users</span>
        </GlassPill>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-default bg-subtle/50 text-[11px] font-semibold text-muted">
              <th className="py-3 px-4 font-semibold">User</th>
              <th className="py-3 px-4 font-semibold">Email</th>
              <th className="py-3 px-4 font-semibold">Role</th>
              <th className="py-3 px-4 font-semibold">Joined</th>
              <th className="py-3 px-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {users.map((u: any) => {
              const joinedDate = new Date(u.created_at).toLocaleDateString(
                "en-US",
                {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                }
              );
              const displayName = u.email
                ? u.email.split("@")[0]
                : `${u.id.slice(0, 12)}…`;

              return (
                <tr
                  key={u.id}
                  className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                >
                  <td className="py-3 px-4 font-medium text-default">
                    <span
                      title={u.id}
                      className="truncate max-w-[140px] block"
                    >
                      {displayName}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-soft">
                    {u.email || "No email"}
                  </td>
                  <td className="py-3 px-4">
                    <GlassPill
                      material={u.role === "admin" ? "tinted" : "clear"}
                      className={`gap-1 px-2.5 py-0.5 text-[10px] font-bold ${
                        u.role === "admin"
                          ? "bg-amber-500/20 text-amber-700 dark:text-amber-400"
                          : "text-muted"
                      }`}
                    >
                      {u.role === "admin" && <FaIcon icon={faShieldHalved} className="h-2.5 w-2.5" />}
                      {u.role || "user"}
                    </GlassPill>
                  </td>
                  <td className="py-3 px-4 text-muted">{joinedDate}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex justify-end">
                      <UserCheck
                        userId={u.id}
                        initialRole={u.role || "user"}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </GlassCard>
  );
}
