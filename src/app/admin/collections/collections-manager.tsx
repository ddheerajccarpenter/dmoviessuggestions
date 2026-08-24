"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2, Loader2, ArrowRight } from "lucide-react";
import {
  createCollection,
  deleteCollection,
  addCollectionItem,
  removeCollectionItem,
  fetchMediaDetailsForAdmin,
} from "@/lib/actions";
import Image from "next/image";
import { posterUrl } from "@/lib/image";
import { cn } from "@/lib/utils";

interface CollectionsManagerProps {
  initialCollections: any[];
}

export function CollectionsManager({ initialCollections }: CollectionsManagerProps) {
  const [collections, setCollections] = useState(initialCollections);
  const [activeId, setActiveId] = useState(initialCollections[0]?.id || "");
  const [isPending, startTransition] = useTransition();

  // Create form state
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");

  // Add Item form state
  const [mediaType, setMediaType] = useState<"movie" | "tv">("movie");
  const [tmdbId, setTmdbId] = useState("");
  const [fetchingPreview, setFetchingPreview] = useState(false);
  const [previewItem, setPreviewItem] = useState<any>(null);

  const activeCol = collections.find((c) => c.id === activeId);

  const handleCreateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !slug.trim()) return;

    startTransition(async () => {
      try {
        const created = await createCollection(name.trim(), slug.trim(), description.trim());
        setCollections((prev) => [...prev, { ...created, collection_items: [] }]);
        setActiveId(created.id);
        setName("");
        setSlug("");
        setDescription("");
      } catch (err: any) {
        alert(err.message);
      }
    });
  };

  const handleDeleteCollection = async (colId: string) => {
    if (!confirm("Are you sure you want to delete this collection?")) return;

    startTransition(async () => {
      try {
        await deleteCollection(colId);
        setCollections((prev) => prev.filter((c) => c.id !== colId));
        const remaining = collections.filter((c) => c.id !== colId);
        if (remaining.length > 0) setActiveId(remaining[0].id);
      } catch (err: any) {
        alert(err.message);
      }
    });
  };

  const handleFetchPreview = async () => {
    if (!tmdbId.trim()) return;
    setFetchingPreview(true);
    setPreviewItem(null);

    try {
      const idNum = Number(tmdbId);
      if (isNaN(idNum)) throw new Error("Invalid TMDB ID");

      const details = await fetchMediaDetailsForAdmin(idNum, mediaType);

      if (!details) {
        alert("Media item not found on TMDB.");
        return;
      }

      setPreviewItem(details);
    } catch (err: any) {
      alert(err.message || "Failed to load TMDB preview.");
    } finally {
      setFetchingPreview(false);
    }
  };

  const handleAddItemToCollection = async () => {
    if (!previewItem || !activeId) return;

    startTransition(async () => {
      try {
        const added = await addCollectionItem(activeId, {
          mediaId: previewItem.id,
          mediaType: mediaType,
          title: previewItem.title,
          posterPath: previewItem.posterPath,
          releaseDate: previewItem.releaseDate || null,
          voteAverage: previewItem.voteAverage || null,
        });

        setCollections((prev) =>
          prev.map((c) => {
            if (c.id === activeId) {
              return {
                ...c,
                collection_items: [...(c.collection_items || []), added],
              };
            }
            return c;
          })
        );

        setPreviewItem(null);
        setTmdbId("");
      } catch (err: any) {
        alert(err.message);
      }
    });
  };

  const handleRemoveItem = async (itemId: string) => {
    if (!activeId) return;
    startTransition(async () => {
      try {
        await removeCollectionItem(itemId, activeId);
        setCollections((prev) =>
          prev.map((c) => {
            if (c.id === activeId) {
              return {
                ...c,
                collection_items: c.collection_items.filter((item: any) => item.id !== itemId),
              };
            }
            return c;
          })
        );
      } catch (err: any) {
        alert(err.message);
      }
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Left sidebar: Collection Selector & Creator */}
      <div className="space-y-6 lg:col-span-1">
        <div className="rounded-2xl border border-default bg-surface p-4 sm:p-5 space-y-4 shadow-soft">
          <h3 className="text-xs font-semibold text-muted">
            Themed Collections
          </h3>
          <div className="flex flex-col gap-1">
            {collections.map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => {
                  setActiveId(col.id);
                  setPreviewItem(null);
                  setTmdbId("");
                }}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-all",
                  col.id === activeId
                    ? "bg-accent-soft text-accent"
                    : "hover:bg-subtle text-default"
                )}
              >
                <span className="truncate">{col.name}</span>
                <span className="text-xs text-muted">
                  {col.collection_items?.length || 0}
                </span>
              </button>
            ))}
          </div>

          <hr className="border-default" />

          {/* Create new collection form */}
          <form onSubmit={handleCreateCollection} className="space-y-3">
            <h4 className="text-xs font-semibold text-muted">
              Add New Collection
            </h4>
            <div className="space-y-2">
              <input
                type="text"
                placeholder="Collection Name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
                }}
                className="w-full rounded-lg px-3 py-2 text-xs bg-subtle border border-default text-default focus:outline-none focus:border-accent"
                required
              />
              <input
                type="text"
                placeholder="slug-url"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full rounded-lg px-3 py-2 text-xs bg-subtle border border-default text-default focus:outline-none focus:border-accent font-mono"
                required
              />
              <textarea
                placeholder="Description / Theme note"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg px-3 py-2 text-xs bg-subtle border border-default text-default focus:outline-none focus:border-accent h-16 resize-none"
              />
              <button
                type="submit"
                disabled={isPending || !name.trim() || !slug.trim()}
                className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-accent text-accent-contrast text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition-all"
              >
                {isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" /> Create
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Right Column: Active Collection Editor */}
      <div className="lg:col-span-3 space-y-6">
        {activeCol ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h2 className="text-xl font-bold text-default">
                  {activeCol.name}
                </h2>
                <p className="text-xs text-muted">URL: /collections/{activeCol.slug}</p>
              </div>
              <button
                onClick={() => handleDeleteCollection(activeCol.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-muted rounded-lg border border-default hover:bg-surface-hover hover:text-error transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Collection
              </button>
            </div>

            {/* Form to add new movie */}
            <div className="p-5 rounded-2xl border border-default bg-surface shadow-soft space-y-4">
              <h3 className="text-xs font-semibold text-muted">
                Add Movie/TV Series by TMDB ID
              </h3>
              <div className="flex flex-wrap gap-2.5 items-center">
                <select
                  value={mediaType}
                  onChange={(e) => {
                    setMediaType(e.target.value as "movie" | "tv");
                    setPreviewItem(null);
                  }}
                  className="rounded-lg px-3 py-2 text-xs bg-subtle border border-default text-default"
                >
                  <option value="movie">Movie</option>
                  <option value="tv">TV Series</option>
                </select>
                <input
                  type="text"
                  placeholder="TMDB ID (e.g. 27205)"
                  value={tmdbId}
                  onChange={(e) => setTmdbId(e.target.value)}
                  className="rounded-lg px-3 py-2 text-xs bg-subtle border border-default text-default focus:outline-none focus:border-accent flex-1 max-w-[200px]"
                />
                <button
                  type="button"
                  onClick={handleFetchPreview}
                  disabled={fetchingPreview || !tmdbId}
                  className="rounded-lg border border-default bg-surface hover:bg-subtle px-3.5 py-2 text-xs font-medium text-default transition-colors"
                >
                  {fetchingPreview ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    "Load Preview"
                  )}
                </button>
              </div>

              {/* Preview Box */}
              {previewItem && (
                <div className="flex gap-4 p-4 rounded-xl border border-default bg-subtle/50 items-center justify-between animate-fade-in">
                  <div className="flex gap-3 items-center">
                    <div className="relative w-12 h-18 rounded-lg overflow-hidden flex-shrink-0 bg-subtle">
                      <Image
                        src={posterUrl(previewItem.posterPath, "sm") || "/icons/icon-512.png"}
                        alt={previewItem.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-default">{previewItem.title}</h4>
                      <span className="text-xs text-muted">
                        {previewItem.year || "N/A"} · {mediaType === "tv" ? "TV Series" : "Movie"}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddItemToCollection}
                    disabled={isPending}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-accent-contrast text-xs font-semibold hover:opacity-90 active:scale-95 transition-all"
                  >
                    {isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <>
                        Add <ArrowRight className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* List current movies */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-muted">
                Items listed in this Collection ({activeCol.collection_items?.length || 0})
              </h3>

              {activeCol.collection_items && activeCol.collection_items.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {activeCol.collection_items.map((item: any) => (
                    <div
                      key={item.id}
                      className="group relative rounded-xl overflow-hidden border border-default bg-surface shadow-soft flex flex-col justify-between"
                    >
                      <div className="relative aspect-[2/3] w-full bg-subtle">
                        <Image
                          src={posterUrl(item.poster_path, "md") || "/icons/icon-512.png"}
                          alt={item.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="p-3 space-y-2">
                        <div>
                          <p className="text-xs font-semibold text-default truncate">{item.title}</p>
                          <p className="text-[10px] text-muted capitalize">{item.media_type}</p>
                        </div>
                        <button
                          onClick={() => handleRemoveItem(item.id)}
                          className="w-full flex items-center justify-center gap-1 py-1 rounded-md text-[10px] text-muted hover:text-error hover:bg-surface-hover border border-default transition-colors"
                        >
                          <Trash2 className="h-3 w-3" /> Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 rounded-xl border border-dashed border-default text-xs text-muted">
                  No movies or shows in this collection yet.
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center py-12 text-muted">No collection selected.</div>
        )}
      </div>
    </div>
  );
}
