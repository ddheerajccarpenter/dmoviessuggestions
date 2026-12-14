"use client";

import { useState, useTransition } from "react";
import { changeUserRole } from "@/lib/actions";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import { GlassSelect } from "@/components/liquid-glass/glass-select";
import { toast } from "@/components/liquid-glass/glass-toast";
import { FaIcon } from "@/components/ui/fa-icon";

export function UserCheck({
  userId,
  initialRole,
}: {
  userId: string;
  initialRole: "user" | "admin";
}) {
  const [role, setRole] = useState<"user" | "admin">(initialRole);
  const [isPending, startTransition] = useTransition();

  const handleRoleChange = (next: string | null) => {
    if (next !== "user" && next !== "admin") return;
    if (next === role) return;
    const prevRole = role;
    setRole(next);
    startTransition(async () => {
      try {
        await changeUserRole(userId, next);
        toast.success(`Role updated to ${next}`);
      } catch (err) {
        console.error(err);
        setRole(prevRole);
        toast.error("Failed to update user role");
      }
    });
  };

  return (
    <div className="flex items-center gap-2">
      <GlassSelect
        label={<span className="sr-only">Role</span>}
        value={role}
        onValueChange={handleRoleChange}
        disabled={isPending}
        tempo="quick"
        className="w-28 gap-0"
        options={[
          { value: "user", label: "User" },
          { value: "admin", label: "Admin" },
        ]}
      />
      {isPending && <FaIcon icon={faSpinner} spin className="h-3.5 w-3.5 text-accent" />}
    </div>
  );
}
