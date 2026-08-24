import { supabaseAdmin } from "@/lib/supabase";
import { CollectionsManager } from "./collections-manager";

async function getAdminCollections() {
  try {
    const { data, error } = await supabaseAdmin
      .from("collections")
      .select("*, collection_items(*)")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (err) {
    console.error("[admin-collections] Failed to load collections", err);
    return [];
  }
}

import { Suspense } from "react";
import { connection } from "next/server";

export default function AdminCollectionsPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-default">Manage Curated Collections</h2>
        <p className="text-xs text-muted">
          Create themed collections and manage their movie/series listings.
        </p>
      </div>

      <Suspense fallback={<div className="h-48 rounded-2xl bg-surface border border-default animate-pulse" />}>
        <AdminCollectionsLoader />
      </Suspense>
    </div>
  );
}

async function AdminCollectionsLoader() {
  await connection();
  const collections = await getAdminCollections();
  return <CollectionsManager initialCollections={collections} />;
}
