"use client";

import { usePathname, useRouter } from "next/navigation";
import { faCompass, faTableCellsLarge, faUsers } from "@fortawesome/free-solid-svg-icons";
import { GlassTabs } from "@/components/liquid-glass";
import { FaIcon } from "@/components/ui/fa-icon";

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
    <div className="max-w-full overflow-x-auto scrollbar-none">
      <GlassTabs<AdminRoute>
        aria-label="Admin sections"
        value={active}
        onValueChange={(href) => router.push(href)}
        size="md"
        options={[
          {
            value: "/admin",
            label: "Dashboard",
            icon: <FaIcon icon={faTableCellsLarge} className="h-3.5 w-3.5" />,
          },
          {
            value: "/admin/collections",
            label: "Collections",
            icon: <FaIcon icon={faCompass} className="h-3.5 w-3.5" />,
          },
          {
            value: "/admin/users",
            label: "Users",
            icon: <FaIcon icon={faUsers} className="h-3.5 w-3.5" />,
          },
        ]}
      />
    </div>
  );
}
