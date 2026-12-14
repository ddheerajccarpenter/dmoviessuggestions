import { getProfile } from "@/lib/actions";
import { redirect } from "next/navigation";
import { faShieldHalved } from "@fortawesome/free-solid-svg-icons";
import { AdminNavLinks } from "./nav-links";
import { connection } from "next/server";
import { Suspense } from "react";
import { FaIcon } from "@/components/ui/fa-icon";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<AdminLayoutSkeleton />}>
      <AdminGuard>
        <div className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8 xl:px-12 space-y-8">
          {/* Header Info */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-default">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-accent text-xs font-semibold">
                <FaIcon icon={faShieldHalved} className="h-3.5 w-3.5" />
                <span>Admin Console</span>
              </div>
              <h1 className="text-2xl font-bold text-default">
                Management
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
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8 xl:px-12 space-y-8 animate-pulse">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-default">
        <div className="space-y-2">
          <div className="h-4 w-32 bg-surface rounded" />
          <div className="h-7 w-48 bg-surface rounded" />
        </div>
        <div className="h-9 w-48 bg-surface rounded-xl" />
      </div>
      <div className="h-64 bg-surface rounded-2xl border border-default" />
    </div>
  );
}
