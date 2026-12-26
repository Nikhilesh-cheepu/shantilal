import { cacheLife } from "next/cache";

export type YouTubeVideo = {
  id: string;
  title: string;
  url: string;
  published: string;
  isShort: boolean;
};

const decode = (s: string) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

/** YouTube's public channel RSS feed (latest 15 uploads, no API key), cached for an hour. Throws so failures are never cached. */
async function fetchChannelFeed(channelId: string): Promise<YouTubeVideo[]> {
  "use cache";
  cacheLife({ stale: 600, revalidate: 3600, expire: 7 * 86400 });

  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`);
  if (!res.ok) throw new Error(`YouTube feed ${res.status}`);
  const xml = await res.text();

  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)]
    .map(([, entry]) => {
      const id = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1] ?? "";
      const url = entry.match(/<link rel="alternate" href="([^"]+)"/)?.[1] ?? `https://www.youtube.com/watch?v=${id}`;
      return {
        id,
        title: decode(entry.match(/<title>([^<]*)<\/title>/)?.[1] ?? "").trim(),
        url,
        published: entry.match(/<published>([^<]+)<\/published>/)?.[1] ?? "",
        isShort: url.includes("/shorts/"),
      };
    })
    .filter((v) => v.id);
}

export async function youtubeVideos(channelId: string, limit = 10): Promise<YouTubeVideo[]> {
  try {
    return (await fetchChannelFeed(channelId)).slice(0, limit);
  } catch {
    return [];
  }
}
