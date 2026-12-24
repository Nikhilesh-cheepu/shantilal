import { cacheLife } from "next/cache";

export type InstagramPost = {
  id: string;
  permalink: string;
  image: string;
  caption: string;
  isVideo: boolean;
};

type BeholdPost = {
  id: string;
  permalink: string;
  mediaType?: string;
  mediaUrl?: string;
  thumbnailUrl?: string;
  caption?: string;
  prunedCaption?: string;
  sizes?: Partial<Record<"small" | "medium" | "large" | "full", { mediaUrl?: string }>>;
};

/** Behold.so JSON feed (connected to the hospital's Instagram), cached for an hour. Throws so failures are never cached. */
async function fetchBehold(feedId: string): Promise<InstagramPost[]> {
  "use cache";
  cacheLife({ stale: 600, revalidate: 3600, expire: 7 * 86400 });

  const res = await fetch(`https://feeds.behold.so/${encodeURIComponent(feedId)}`);
  if (!res.ok) throw new Error(`Behold feed ${res.status}`);
  const data = (await res.json()) as BeholdPost[] | { posts?: BeholdPost[] };
  const posts = Array.isArray(data) ? data : (data.posts ?? []);

  return posts
    .map((p) => ({
      id: p.id,
      permalink: p.permalink,
      image: p.sizes?.medium?.mediaUrl ?? p.thumbnailUrl ?? p.mediaUrl ?? "",
      caption: (p.prunedCaption ?? p.caption ?? "").trim(),
      isVideo: p.mediaType === "VIDEO",
    }))
    .filter((p) => p.image && p.permalink);
}

export async function instagramPosts(limit = 8): Promise<InstagramPost[]> {
  const feedId = process.env.BEHOLD_FEED_ID;
  if (!feedId) return [];
  try {
    return (await fetchBehold(feedId)).slice(0, limit);
  } catch {
    return [];
  }
}
