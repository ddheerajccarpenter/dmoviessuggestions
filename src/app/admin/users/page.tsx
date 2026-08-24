import { supabaseAdmin } from "@/lib/supabase";
import { UserCheck } from "./user-check";

async function getUsersList() {
  try {
    const { data, error } = await supabaseAdmin
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (err) {
    console.error("[admin-users] Failed to fetch users", err);
    return [];
  }
}

import { Suspense } from "react";
import { connection } from "next/server";

export default function AdminUsersPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-default">Registered Members</h2>
        <p className="text-xs text-muted">
          Manage system users and administrative access levels.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-default bg-surface h-32 animate-pulse flex items-center justify-center text-xs text-muted">
            Loading user registry...
          </div>
        }
      >
        <AdminUsersLoader />
      </Suspense>
    </div>
  );
}

async function AdminUsersLoader() {
  await connection();
  const users = await getUsersList();

  return (
    <div className="rounded-2xl border border-default bg-surface overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs font-semibold text-soft">
          <thead>
            <tr className="border-b border-default bg-subtle/50 text-[10px] uppercase tracking-wider text-muted font-bold">
              <th className="p-4">User ID</th>
              <th className="p-4">Email</th>
              <th className="p-4">Registered On</th>
              <th className="p-4">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-default font-normal text-default">
            {users.length > 0 ? (
              users.map((u) => (
                <tr key={u.id} className="hover:bg-subtle/30">
                  <td className="p-4 font-mono text-[10px] text-muted">{u.id}</td>
                  <td className="p-4 font-medium">{u.email || "No Email"}</td>
                  <td className="p-4 text-muted">
                    {new Date(u.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    <UserCheck userId={u.id} initialRole={u.role} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="p-8 text-center text-muted">
                  No members found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
