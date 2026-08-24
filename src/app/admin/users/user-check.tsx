"use client";

import { useState, useTransition } from "react";
import { changeUserRole } from "@/lib/actions";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function UserCheck({
  userId,
  initialRole,
}: {
  userId: string;
  initialRole: "user" | "admin";
}) {
  const [role, setRole] = useState(initialRole);
  const [isPending, startTransition] = useTransition();

  const handleRoleChange = (newRole: "user" | "admin") => {
    startTransition(async () => {
      try {
        await changeUserRole(userId, newRole);
        setRole(newRole);
      } catch (err) {
        console.error(err);
      }
    });
  };

  return (
    <div className="flex items-center gap-2">
      <select
        value={role}
        onChange={(e) => handleRoleChange(e.target.value as "user" | "admin")}
        disabled={isPending}
        className={cn(
          "rounded-lg px-2.5 py-1 text-xs font-semibold bg-subtle border border-default text-default focus:outline-none focus:border-strong cursor-pointer",
          role === "admin" ? "text-accent border-accent/25 bg-accent/8" : "text-soft"
        )}
      >
        <option value="user">User</option>
        <option value="admin">Admin</option>
      </select>
      {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />}
    </div>
  );
}
