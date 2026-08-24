"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Compass, Users2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function AdminNavLinks() {
  const pathname = usePathname();

  const links = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/collections", label: "Collections", icon: Compass },
    { href: "/admin/users", label: "Users", icon: Users2 },
  ];

  return (
    <nav className="flex gap-1.5 p-1 rounded-xl bg-surface border border-default shadow-sm">
      {links.map((link) => {
        const Icon = link.icon;
        const isActive = pathname === link.href;

        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg transition-all",
              isActive
                ? "bg-accent text-[color:var(--accent-contrast)] shadow-sm"
                : "hover:bg-subtle text-muted hover:text-default"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
