"use client";

import Image from "next/image";
import { Play } from "lucide-react";
import { useState } from "react";
import { trackEvent } from "@/lib/analytics";

/** Thumbnail first; the YouTube player only loads after a tap, so the page stays light. */
export function YouTubeShort({ id, title, isShort }: { id: string; title: string; isShort: boolean }) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="relative aspect-[9/16] overflow-hidden rounded-2xl bg-obsidian sm:rounded-3xl">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 size-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => {
            setPlaying(true);
            trackEvent("video_play", { platform: "youtube", video_id: id });
          }}
          aria-label={`Play: ${title}`}
          className="group absolute inset-0 text-left"
        >
          <Image
            src={`https://i.ytimg.com/vi/${id}/${isShort ? "oardefault" : "hqdefault"}.jpg`}
            alt=""
            fill
            sizes="(min-width: 1024px) 18vw, (min-width: 640px) 30vw, 45vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/0 to-black/0" />
          <span className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#ff0033] text-white shadow-lg transition group-hover:scale-110">
            <Play className="size-6 translate-x-0.5 fill-current" aria-hidden />
          </span>
          <span className="absolute inset-x-3 bottom-3 line-clamp-2 text-sm font-semibold text-white">{title}</span>
        </button>
      )}
    </div>
  );
}
