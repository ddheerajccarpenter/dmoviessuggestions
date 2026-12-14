"use client";

import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Compass, Users2 } from "lucide-react";
import { GlassTabs } from "@/components/liquid-glass";

type AdminRoute = "/admin" | "/admin/collections" | "/admin/users";

export function AdminNavLinks() {
  const pathname = usePathname();
  const router = useRouter();

  const active: AdminRoute = pathname.startsWith("/admin/collections")
    ? "/admin/collections"
    : pathname.startsWith("/admin/users")
    ? "/admin/users"
    : "/admin";

  return (
    <GlassTabs<AdminRoute>
      aria-label="Admin sections"
      value={active}
      onValueChange={(href) => router.push(href)}
      size="sm"
      options={[
        {
          value: "/admin",
          label: "Dashboard",
          icon: <LayoutDashboard className="h-3.5 w-3.5" />,
        },
        {
          value: "/admin/collections",
          label: "Collections",
          icon: <Compass className="h-3.5 w-3.5" />,
        },
        {
          value: "/admin/users",
          label: "Users",
          icon: <Users2 className="h-3.5 w-3.5" />,
        },
      ]}
    />
  );
}
