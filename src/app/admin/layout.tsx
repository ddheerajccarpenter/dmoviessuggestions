import { getProfile } from "@/lib/actions";
import { redirect } from "next/navigation";
import { LayoutDashboard, Compass, Users2, ShieldAlert } from "lucide-react";
import { AdminNavLinks } from "./nav-links";
import { connection } from "next/server";
import { Suspense } from "react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<AdminLayoutSkeleton />}>
      <AdminGuard>
        <div className="mx-auto max-w-page px-4 py-8 sm:px-6 space-y-8">
          {/* Header Info */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-default">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-accent text-xs font-bold uppercase tracking-widest">
                <ShieldAlert className="h-4 w-4" />
                <span>Administrator Control Panel</span>
              </div>
              <h1 className="font-display text-3xl font-extrabold text-default tracking-tight">
                Console Management
              </h1>
            </div>

            {/* Tab-styled Navigation */}
            <AdminNavLinks />
          </div>

          <main>{children}</main>
        </div>
      </AdminGuard>
    </Suspense>
  );
}

async function AdminGuard({ children }: { children: React.ReactNode }) {
  await connection();
  const profile = await getProfile();

  if (!profile || profile.role !== "admin") {
    redirect("/");
  }

  return <>{children}</>;
}

function AdminLayoutSkeleton() {
  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 space-y-8 animate-pulse">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-default">
        <div className="space-y-2">
          <div className="h-4 w-40 bg-surface rounded" />
          <div className="h-8 w-60 bg-surface rounded" />
        </div>
        <div className="h-8 w-48 bg-surface rounded-full" />
      </div>
      <div className="h-64 bg-surface rounded-2xl border border-default" />
    </div>
  );
}
