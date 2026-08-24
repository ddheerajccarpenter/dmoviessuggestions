import { supabaseAdmin } from "@/lib/supabase";
import { UserCheck as UserCheckIcon, Shield } from "lucide-react";
import { UserCheck } from "./user-check";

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

import { Suspense } from "react";
import { connection } from "next/server";

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<div className="h-40 rounded-2xl bg-surface border border-default animate-pulse" />}>
      <UsersLoader />
    </Suspense>
  );
}

async function UsersLoader() {
  await connection();
  const users = await getUsers();

  return (
    <div className="rounded-2xl border border-default bg-surface shadow-soft overflow-hidden">
      <div className="p-5 border-b border-default flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-default">Registered Members</h2>
          <p className="text-xs text-muted">Manage roles and permissions for all users.</p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted font-medium bg-subtle px-3 py-1.5 rounded-lg border border-default">
          <UserCheckIcon className="h-3.5 w-3.5 text-accent" />
          <span>{users.length} Users</span>
        </div>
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
              const joinedDate = new Date(u.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              });

              return (
                <tr key={u.id} className="hover:bg-surface-hover transition-colors">
                  <td className="py-3 px-4 font-medium text-default">
                    <span className="truncate max-w-[120px] block">{u.full_name || "Anonymous User"}</span>
                  </td>
                  <td className="py-3 px-4 text-soft">{u.email || "No email"}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        u.role === "admin"
                          ? "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                          : "bg-subtle text-muted border border-default"
                      }`}
                    >
                      {u.role === "admin" && <Shield className="h-2.5 w-2.5" />}
                      {u.role || "user"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-muted">{joinedDate}</td>
                  <td className="py-3 px-4 text-right">
                    <UserCheck userId={u.id} initialRole={u.role || "user"} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
