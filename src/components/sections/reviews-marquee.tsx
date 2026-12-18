"use client";

import { useMemo, useState } from "react";
import { languageLabels, type Review, type ReviewLanguage } from "@/data/reviews";
import { cn } from "@/lib/utils";
import { ReviewCard } from "./review-card";

type Filter = "all" | ReviewLanguage;

/** Auto-gliding review strip (pauses on hover/focus) with a language filter. */
export function ReviewsMarquee({ reviews, dark = true }: { reviews: Review[]; dark?: boolean }) {
  const [filter, setFilter] = useState<Filter>("all");

  const available = useMemo(
    () => (["all", "en", "hi", "te"] as Filter[]).filter((f) => f === "all" || reviews.some((r) => r.language === f)),
    [reviews],
  );
  const filtered = useMemo(() => (filter === "all" ? reviews : reviews.filter((r) => r.language === filter)), [reviews, filter]);
  // Repeat short lists so the track is always wider than the viewport.
  const base = filtered.length >= 6 ? filtered : [...filtered, ...filtered, ...filtered].slice(0, Math.max(6, filtered.length * 3));
  const duration = Math.max(40, base.length * 9);

  return (
    <div>
      <div role="tablist" aria-label="Filter reviews by language" className="container-page flex flex-wrap gap-2">
        {available.map((f) => (
          <button
            key={f}
            role="tab"
            aria-selected={filter === f}
            onClick={() => setFilter(f)}
            className={cn(
              "inline-flex items-center rounded-full border px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest transition pointer-coarse:min-h-11",
              dark
                ? filter === f
                  ? "border-white bg-white text-obsidian"
                  : "border-white/20 text-white/70 hover:border-white/50"
                : filter === f
                  ? "border-ink bg-ink text-white"
                  : "border-line text-muted hover:border-ink/40",
            )}
          >
            {f === "all" ? "All" : languageLabels[f]}
          </button>
        ))}
      </div>

      <div className="group relative mt-8 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
        <ul
          key={filter}
          className="marquee-track flex w-max animate-marquee gap-5 py-2 hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]"
          style={{ "--marquee-duration": `${duration}s` } as React.CSSProperties}
        >
          {[...base, ...base].map((r, i) => (
            <li key={`${r.id}-${i}`} aria-hidden={i >= base.length} className="w-[320px] shrink-0 sm:w-[400px]">
              <ReviewCard review={r} dark={dark} clamp />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
