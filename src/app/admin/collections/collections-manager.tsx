"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { Plus, Trash2, Compass, Loader2, Sparkles, Film, ArrowRight } from "lucide-react";
import {
  createCollection,
  deleteCollection,
  addCollectionItem,
  removeCollectionItem,
  fetchMediaDetailsForAdmin,
} from "@/lib/actions";
import { posterUrl } from "@/lib/image";
import { cn } from "@/lib/utils";

interface CollectionsManagerProps {
  initialCollections: any[];
}

export function CollectionsManager({ initialCollections }: CollectionsManagerProps) {
  const [collections, setCollections] = useState(initialCollections);
  const [activeId, setActiveId] = useState(initialCollections[0]?.id || "");
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [slug, setSlug] = useState("");

  const [tmdbId, setTmdbId] = useState("");
  const [mediaType, setMediaType] = useState<"movie" | "tv">("movie");
  const [previewItem, setPreviewItem] = useState<any | null>(null);
  const [fetchingPreview, setFetchingPreview] = useState(false);

  const activeCol = collections.find((c) => c.id === activeId);

  const handleCreateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !slug.trim()) return;

    startTransition(async () => {
      try {
        const created = await createCollection(name.trim(), desc.trim(), slug.trim());
        setCollections((prev) => [...prev, { ...created, collection_items: [] }]);
        setActiveId(created.id);
        setName("");
        setDesc("");
        setSlug("");
      } catch (err: any) {
        alert(err.message || "Failed to create collection");
      }
    });
  };

  const handleDeleteCollection = async (id: string) => {
    if (confirm("Are you sure you want to delete this curated collection?")) {
      startTransition(async () => {
        try {
          await deleteCollection(id);
          const remaining = collections.filter((c) => c.id !== id);
          setCollections(remaining);
          if (remaining.length > 0) {
            setActiveId(remaining[0].id);
          }
        } catch (err: any) {
          alert(err.message);
        }
      });
    }
  };

  const handleFetchPreview = async () => {
    const idNum = Number(tmdbId);
    if (isNaN(idNum) || idNum <= 0) return;

    setFetchingPreview(true);
    setPreviewItem(null);
    try {
      const details = await fetchMediaDetailsForAdmin(idNum, mediaType);
      if (details) {
        setPreviewItem(details);
      } else {
        alert("No metadata found for this ID on TMDB.");
      }
    } catch (err) {
      console.error(err);
      alert("Error fetching TMDB details.");
    } finally {
      setFetchingPreview(false);
    }
  };

  const handleAddItemToCollection = async () => {
    if (!previewItem || !activeCol) return;

    startTransition(async () => {
      try {
        await addCollectionItem(activeCol.id, {
          mediaId: previewItem.id,
          mediaType: mediaType,
          title: previewItem.title,
          posterPath: previewItem.posterPath,
          releaseDate: previewItem.releaseDate || "",
          voteAverage: previewItem.voteAverage || 0,
        });

        setCollections((prev) =>
          prev.map((c) => {
            if (c.id === activeCol.id) {
              const newItem = {
                id: Math.random().toString(), // temp key
                collection_id: c.id,
                media_id: previewItem.id,
                media_type: mediaType,
                title: previewItem.title,
                poster_path: previewItem.posterPath,
                release_date: previewItem.releaseDate || "",
                vote_average: previewItem.voteAverage || 0,
              };
              return { ...c, collection_items: [...(c.collection_items || []), newItem] };
            }
            return c;
          })
        );

        setTmdbId("");
        setPreviewItem(null);
      } catch (err: any) {
        alert(err.message);
      }
    });
  };

  const handleRemoveItem = async (itemId: string, collectionId: string) => {
    startTransition(async () => {
      try {
        await removeCollectionItem(itemId, collectionId);
        setCollections((prev) =>
          prev.map((c) => {
            if (c.id === collectionId) {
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
        <div className="rounded-2xl border border-default bg-surface p-5 space-y-4 shadow-sm">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
            Themed Playlists
          </h3>
          <div className="flex flex-col gap-1.5">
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
                  "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-all",
                  col.id === activeId
                    ? "bg-accent/8 text-accent border border-accent/15"
                    : "hover:bg-subtle text-default border border-transparent"
                )}
              >
                <span className="truncate">{col.name}</span>
                <span className="text-xs font-medium text-muted">
                  {col.collection_items?.length || 0}
                </span>
              </button>
            ))}
          </div>

          <hr className="border-default" />

          {/* Create new collection form */}
          <form onSubmit={handleCreateCollection} className="space-y-3">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-muted">
              Add New Collection
            </h4>
            <div className="space-y-2">
              <input
                type="text"
                placeholder="Collection Name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);

                  setSlug(
                    e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/(^-|-$)/g, "")
                  );
                }}
                className="w-full rounded-lg px-2.5 py-1.5 text-xs bg-subtle border border-default text-default focus:outline-none focus:border-strong"
                disabled={isPending}
                required
              />
              <input
                type="text"
                placeholder="custom-url-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full rounded-lg px-2.5 py-1.5 text-xs bg-subtle border border-default text-default focus:outline-none focus:border-strong"
                disabled={isPending}
                required
              />
              <textarea
                placeholder="Description of this vibe..."
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                rows={2}
                className="w-full rounded-lg px-2.5 py-1.5 text-xs bg-subtle border border-default text-default focus:outline-none focus:border-strong"
                disabled={isPending}
              />
              <button
                type="submit"
                disabled={isPending}
                className="flex items-center justify-center gap-1 w-full py-1.5 rounded-lg text-xs font-semibold bg-accent text-[color:var(--accent-contrast)] hover:brightness-110 active:scale-95"
              >
                {isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" /> Create Collection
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
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h2 className="text-2xl font-black text-default tracking-tight">
                  {activeCol.name}
                </h2>
                <p className="text-xs text-muted">URL: /collections/{activeCol.slug}</p>
              </div>
              <button
                onClick={() => handleDeleteCollection(activeCol.id)}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-default rounded-full border border-border bg-subtle hover:bg-surface-hover"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Collection
              </button>
            </div>

            {/* Form to add new movie */}
            <div className="p-5 rounded-2xl border border-default bg-surface shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
                Add Movie/TV Series by TMDB ID
              </h3>
              <div className="flex flex-wrap gap-3 items-center">
                <select
                  value={mediaType}
                  onChange={(e) => {
                    setMediaType(e.target.value as "movie" | "tv");
                    setPreviewItem(null);
                  }}
                  className="rounded-lg px-2.5 py-1.5 text-xs bg-subtle border border-default text-default"
                >
                  <option value="movie">Movie</option>
                  <option value="tv">TV Series</option>
                </select>
                <input
                  type="text"
                  placeholder="TMDB ID (e.g. 27205)"
                  value={tmdbId}
                  onChange={(e) => setTmdbId(e.target.value)}
                  className="rounded-lg px-2.5 py-1.5 text-xs bg-subtle border border-default text-default focus:outline-none focus:border-strong"
                />
                <button
                  type="button"
                  onClick={handleFetchPreview}
                  disabled={fetchingPreview || !tmdbId}
                  className="rounded-lg border border-default hover:bg-subtle px-3 py-1.5 text-xs font-semibold text-soft"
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
                      <h4 className="text-xs font-bold text-default">{previewItem.title}</h4>
                      <span className="text-[10px] text-muted">
                        Year: {previewItem.year || "N/A"}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddItemToCollection}
                    disabled={isPending}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-[color:var(--accent-contrast)] text-xs font-semibold hover:brightness-110 active:scale-95 transition-all"
                  >
                    {isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <>
                        Add <ArrowRight className="h-3 w-3" />
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* List current movies */}
            <div className="space-y-3.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
                Items listed in this Collection
              </h3>

              {activeCol.collection_items && activeCol.collection_items.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {activeCol.collection_items.map((item: any) => (
                    <div
                      key={item.id}
                      className="group relative rounded-xl overflow-hidden border border-default bg-surface shadow-sm flex flex-col justify-between"
                    >
                      <div className="relative aspect-[2/3] w-full bg-subtle">
                        <Image
                          src={posterUrl(item.poster_path, "md") || "/icons/icon-512.png"}
                          alt={item.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="p-3 space-y-3">
                        <div className="space-y-0.5">
                          <h4 className="text-xs font-bold text-default line-clamp-1">{item.title}</h4>
                          <span className="text-[10px] text-muted capitalize">
                            {item.media_type === "tv" ? "TV Series" : "Movie"}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.id, activeCol.id)}
                          className="flex items-center justify-center gap-1.5 w-full py-1 rounded-lg text-[10px] font-semibold text-default hover:bg-surface-hover border border-transparent transition-all"
                        >
                          <Trash2 className="h-3 w-3" /> Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-10 border border-dashed border-default rounded-2xl bg-surface/50 text-center text-muted">
                  <Film className="h-6 w-6 mb-2 text-muted animate-pulse" />
                  <p className="text-xs font-semibold">No items in this collection yet.</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center py-10 text-muted">No collections selected.</div>
        )}
      </div>
    </div>
  );
}
