"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Compass, Users2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function AdminNavLinks() {
  const pathname = usePathname();

  const links = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { href: "/admin/collections", label: "Collections", icon: Compass },
    { href: "/admin/users", label: "Users", icon: Users2 },
  ];

  return (
    <div className="flex gap-1 bg-surface p-1 rounded-xl border border-default">
      {links.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all",
              active
                ? "bg-accent text-accent-contrast shadow-soft"
                : "text-muted hover:text-default hover:bg-surface-hover"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </Link>
        );
      })}
    </div>
  );
}
