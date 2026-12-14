"use client";

import { useEffect, useState, useTransition } from "react";
import { faArrowRight, faPlus, faTrash } from "@fortawesome/free-solid-svg-icons";
import { FaIcon } from "@/components/ui/fa-icon";
import {
  createCollection,
  deleteCollection,
  addCollectionItem,
  removeCollectionItem,
  fetchMediaDetailsForAdmin,
} from "@/lib/actions";
import Image from "next/image";
import { posterUrl } from "@/lib/image";
import {
  GlassActionButton,
  GlassButton,
  GlassCard,
} from "@/components/liquid-glass";
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
  createConfirm,
} from "@/components/liquid-glass/glass-dialog";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { GlassSelect } from "@/components/liquid-glass/glass-select";
import { toast } from "@/components/liquid-glass/glass-toast";
import { cn } from "@/lib/utils";

interface CollectionsManagerProps {
  initialCollections: any[];
}

export function CollectionsManager({
  initialCollections,
}: CollectionsManagerProps) {
  const [collections, setCollections] = useState(initialCollections);
  const [activeId, setActiveId] = useState(initialCollections[0]?.id || "");
  const [isPending, startTransition] = useTransition();
  const [confirmDelete] = useState(() => createConfirm());

  // Create form state
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");

  // Add Item form state
  const [mediaType, setMediaType] = useState<"movie" | "tv">("movie");
  const [tmdbId, setTmdbId] = useState("");
  const [previewItem, setPreviewItem] = useState<any>(null);

  useEffect(() => {
    setCollections(initialCollections);
  }, [initialCollections]);

  const activeCol = collections.find((c) => c.id === activeId);

  const handleCreateCollection = async () => {
    if (!name.trim() || !slug.trim()) return;
    // Correct signature: (name, description, slug)
    const created = await createCollection(
      name.trim(),
      description.trim(),
      slug.trim()
    );
    setCollections((prev) => [...prev, { ...created, collection_items: [] }]);
    setActiveId(created.id);
    setName("");
    setSlug("");
    setDescription("");
    toast.success(`Created "${created.name}"`);
  };

  const handleDeleteCollection = async (colId: string) => {
    const ok = await confirmDelete();
    if (!ok) return;

    const remaining = collections.filter((c) => c.id !== colId);
    startTransition(async () => {
      try {
        await deleteCollection(colId);
        setCollections(remaining);
        if (activeId === colId) {
          setActiveId(remaining[0]?.id || "");
        }
        toast.success("Collection deleted");
      } catch (err: any) {
        toast.error(err?.message || "Failed to delete collection");
      }
    });
  };

  const handleFetchPreview = async () => {
    if (!tmdbId.trim()) return;
    setPreviewItem(null);
    const idNum = Number(tmdbId);
    if (!Number.isInteger(idNum) || idNum <= 0) {
      throw new Error("Invalid TMDB ID");
    }

    const details = await fetchMediaDetailsForAdmin(idNum, mediaType);
    if (!details) {
      throw new Error("Media item not found on TMDB.");
    }
    setPreviewItem(details);
  };

  const handleAddItemToCollection = async () => {
    if (!previewItem || !activeId) return;

    const added = await addCollectionItem(activeId, {
      mediaId: previewItem.id,
      mediaType,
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
    toast.success(`Added "${added.title}"`);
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
                collection_items: c.collection_items.filter(
                  (item: any) => item.id !== itemId
                ),
              };
            }
            return c;
          })
        );
        toast.success("Item removed");
      } catch (err: any) {
        toast.error(err?.message || "Failed to remove item");
      }
    });
  };

  return (
    <>
      <GlassDialog alert controller={confirmDelete.controller}>
        <GlassDialogContent>
          <GlassDialogTitle>Delete Collection?</GlassDialogTitle>
          <GlassDialogDescription>
            This permanently deletes this curated collection and all its items.
          </GlassDialogDescription>
          <GlassDialogFooter>
            <GlassDialogClose>Cancel</GlassDialogClose>
            <GlassDialogClose variant="destructive" value="confirm">
              Delete
            </GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left sidebar: Collection Selector & Creator */}
        <div className="space-y-6 lg:col-span-1">
          <GlassCard material="clear" className="rounded-3xl p-4 sm:p-5 space-y-4">
            <h3 className="text-xs font-semibold text-muted">
              Themed Collections
            </h3>
            <div className="flex flex-col gap-1.5">
              {collections.map((col) => (
                <GlassButton
                  key={col.id}
                  type="button"
                  size="sm"
                  material={col.id === activeId ? "tinted" : "clear"}
                  onClick={() => {
                    setActiveId(col.id);
                    setPreviewItem(null);
                    setTmdbId("");
                  }}
                  className={cn(
                    "w-full justify-between rounded-xl px-3",
                    col.id === activeId && "bg-accent text-accent-contrast"
                  )}
                >
                  <span className="truncate">{col.name}</span>
                  <span className="text-xs opacity-75">
                    {col.collection_items?.length || 0}
                  </span>
                </GlassButton>
              ))}
            </div>

            <hr className="border-default" />

            {/* Create new collection form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleCreateCollection().catch((err: Error) =>
                  toast.error(err.message)
                );
              }}
              className="space-y-3"
            >
              <h4 className="text-xs font-semibold text-muted">
                Add New Collection
              </h4>
              <div className="space-y-2.5">
                <GlassInput
                  size="sm"
                  placeholder="Collection Name"
                  value={name}
                  onValueChange={(val) => {
                    setName(val);
                    setSlug(
                      val
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/^-|-$/g, "")
                    );
                  }}
                  className="w-full"
                  required
                />
                <GlassInput
                  size="sm"
                  placeholder="slug-url"
                  value={slug}
                  onValueChange={setSlug}
                  className="w-full"
                  inputClassName="font-mono"
                  required
                />
                <textarea
                  placeholder="Description / Theme note"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-2xl px-3.5 py-2.5 text-xs bg-subtle border border-default text-default focus:outline-none focus:border-accent h-16 resize-none"
                />
                <GlassActionButton
                  type="button"
                  size="sm"
                  material="tinted"
                  className="w-full bg-accent text-accent-contrast justify-center"
                  icon={<FaIcon icon={faPlus} className="h-3.5 w-3.5" />}
                  pendingLabel="Creating"
                  successLabel="Created"
                  resetAfter={1200}
                  disabled={isPending || !name.trim() || !slug.trim()}
                  onAction={handleCreateCollection}
                  onActionError={(err) =>
                    toast.error(
                      err instanceof Error ? err.message : "Failed to create"
                    )
                  }
                >
                  Create
                </GlassActionButton>
              </div>
            </form>
          </GlassCard>
        </div>

        {/* Right Column: Active Collection Editor */}
        <div className="lg:col-span-3 space-y-6">
          {activeCol ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <h2 className="text-xl font-bold text-default">
                    {activeCol.name}
                  </h2>
                  <p className="text-xs text-muted">
                    URL: /collections/{activeCol.slug}
                  </p>
                </div>
                <GlassButton
                  size="sm"
                  material="clear"
                  onClick={() => handleDeleteCollection(activeCol.id)}
                  icon={<FaIcon icon={faTrash} className="h-3.5 w-3.5 text-red-500" />}
                  iconPosition="start"
                >
                  Delete Collection
                </GlassButton>
              </div>

              {/* Form to add new movie */}
              <GlassCard material="clear" className="p-5 rounded-3xl space-y-4">
                <h3 className="text-xs font-semibold text-muted">
                  Add Movie/TV Series by TMDB ID
                </h3>
                <div className="flex flex-wrap gap-3 items-center">
                  <GlassSelect
                    label={<span className="sr-only">Media type</span>}
                    value={mediaType}
                    onValueChange={(val) => {
                      if (val === "movie" || val === "tv") {
                        setMediaType(val);
                        setPreviewItem(null);
                      }
                    }}
                    tempo="quick"
                    className="w-36 gap-0"
                    options={[
                      { value: "movie", label: "Movie" },
                      { value: "tv", label: "TV Series" },
                    ]}
                  />
                  <GlassInput
                    size="md"
                    placeholder="TMDB ID (e.g. 27205)"
                    value={tmdbId}
                    onValueChange={setTmdbId}
                    className="flex-1 max-w-[220px]"
                  />
                  <GlassActionButton
                    type="button"
                    size="md"
                    material="clear"
                    pendingLabel="Loading"
                    successLabel="Loaded"
                    resetAfter={900}
                    disabled={!tmdbId.trim()}
                    onAction={handleFetchPreview}
                    onActionError={(err) =>
                      toast.error(
                        err instanceof Error
                          ? err.message
                          : "Failed to load TMDB preview."
                      )
                    }
                  >
                    Load Preview
                  </GlassActionButton>
                </div>

                {/* Preview Box */}
                {previewItem && (
                  <div className="flex gap-4 p-4 rounded-2xl border border-default bg-subtle/50 items-center justify-between fade-in-up">
                    <div className="flex gap-3 items-center">
                      <div className="relative w-12 h-18 rounded-lg overflow-hidden flex-shrink-0 bg-subtle">
                        <Image
                          src={
                            posterUrl(previewItem.posterPath, "sm") ||
                            "/icons/icon-512.png"
                          }
                          alt={previewItem.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-default">
                          {previewItem.title}
                        </h4>
                        <span className="text-xs text-muted">
                          {previewItem.year || "N/A"} ·{" "}
                          {mediaType === "tv" ? "TV Series" : "Movie"}
                        </span>
                      </div>
                    </div>
                    <GlassActionButton
                      type="button"
                      size="sm"
                      material="tinted"
                      className="bg-accent text-accent-contrast"
                      icon={<FaIcon icon={faArrowRight} className="h-3.5 w-3.5" />}
                      pendingLabel="Adding"
                      successLabel="Added"
                      resetAfter={1000}
                      disabled={isPending}
                      onAction={handleAddItemToCollection}
                      onActionError={(err) =>
                        toast.error(
                          err instanceof Error ? err.message : "Failed to add"
                        )
                      }
                    >
                      Add
                    </GlassActionButton>
                  </div>
                )}
              </GlassCard>

              {/* List current movies */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-muted">
                  Items listed in this Collection (
                  {activeCol.collection_items?.length || 0})
                </h3>

                {activeCol.collection_items &&
                activeCol.collection_items.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {activeCol.collection_items.map((item: any) => (
                      <GlassCard
                        key={item.id}
                        material="clear"
                        className="group relative rounded-2xl overflow-hidden flex flex-col justify-between"
                      >
                        <div className="relative aspect-[2/3] w-full bg-subtle">
                          <Image
                            src={
                              posterUrl(item.poster_path, "md") ||
                              "/icons/icon-512.png"
                            }
                            alt={item.title}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="p-3 space-y-2">
                          <div>
                            <p className="text-xs font-semibold text-default truncate">
                              {item.title}
                            </p>
                            <p className="text-[10px] text-muted capitalize">
                              {item.media_type}
                            </p>
                          </div>
                          <GlassButton
                            size="sm"
                            material="clear"
                            onClick={() => handleRemoveItem(item.id)}
                            icon={<FaIcon icon={faTrash} className="h-3 w-3" />}
                            iconPosition="start"
                            className="w-full"
                          >
                            Remove
                          </GlassButton>
                        </div>
                      </GlassCard>
                    ))}
                  </div>
                ) : (
                  <GlassCard
                    material="clear"
                    className="text-center py-12 rounded-3xl text-xs text-muted"
                  >
                    No movies or shows in this collection yet.
                  </GlassCard>
                )}
              </div>
            </div>
          ) : (
            <GlassCard
              material="clear"
              className="text-center py-12 rounded-3xl text-muted"
            >
              No collection selected.
            </GlassCard>
          )}
        </div>
      </div>
    </>
  );
}
