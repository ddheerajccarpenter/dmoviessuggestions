import { NextRequest, NextResponse } from "next/server";
import { searchMulti } from "@/lib/tmdb";
import { getCollections } from "@/lib/actions";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() || "";
  const type = searchParams.get("type") || "all";

  if (!query) {
    return NextResponse.json({ items: [], collections: [] });
  }

  try {
    const [mediaResults, allCollections] = await Promise.all([
      type === "collections" ? Promise.resolve([]) : searchMulti(query),
      type === "all" || type === "collections"
        ? getCollections().catch(() => [])
        : Promise.resolve([]),
    ]);

    const qLower = query.toLowerCase();
    const filtered = mediaResults
      .filter((item) => {
        if (type === "movie") return item.mediaType === "movie";
        if (type === "tv") return item.mediaType === "tv";
        return true;
      })
      .sort((a, b) => Number(b.title.toLowerCase() === qLower) - Number(a.title.toLowerCase() === qLower))
      .slice(0, type === "all" ? 20 : 12)
      .map((item) => ({
        id: item.id,
        mediaType: item.mediaType,
        title: item.title,
        year: item.year,
        voteAverage: item.voteAverage,
        posterPath: item.posterPath,
      }));

    const matchedCollections = allCollections
      .filter(
        (c) =>
          c.name.toLowerCase().includes(qLower) ||
          (c.description || "").toLowerCase().includes(qLower)
      )
      .slice(0, 4)
      .map((c) => ({
        slug: c.slug,
        name: c.name,
        description: c.description || "Curated collection",
      }));

    return NextResponse.json(
      { items: filtered, collections: matchedCollections },
      {
        headers: {
          "Cache-Control": "public, max-age=60, s-maxage=60",
        },
      }
    );
  } catch (err) {
    console.error("Search API error:", err);
    return NextResponse.json(
      { items: [], collections: [] },
      { status: 500 }
    );
  }
}
