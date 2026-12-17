import { Star } from "lucide-react";
import { languageLabels, type Review } from "@/data/reviews";
import { cn } from "@/lib/utils";

export function Stars({ n = 5, className }: { n?: number; className?: string }) {
  return (
    <span className={cn("inline-flex gap-0.5 text-gold-soft", className)} aria-label={`${n} out of 5 stars`} role="img">
      {Array.from({ length: n }).map((_, i) => (
        <Star key={i} className="size-4 fill-current" aria-hidden />
      ))}
    </span>
  );
}

export function ReviewCard({ review, className, dark, clamp }: { review: Review; className?: string; dark?: boolean; clamp?: boolean }) {
  return (
    <figure
      className={cn(
        "flex h-full flex-col rounded-3xl border p-7",
        dark ? "border-white/10 bg-white/[0.04] text-white" : "border-line bg-paper",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <Stars n={review.rating} />
        <span className={cn("rounded-full px-2.5 py-1 font-mono text-[0.65rem] font-bold uppercase tracking-widest", dark ? "bg-white/10 text-white/70" : "bg-alabaster text-muted")}>
          {languageLabels[review.language]}
        </span>
      </div>
      <blockquote
        lang={review.language}
        className={cn("mt-5 flex-1 text-[0.95rem] leading-relaxed", clamp && "line-clamp-6", dark ? "text-white/85" : "text-ink/85")}
      >
        “{review.text}”
      </blockquote>
      <figcaption className="mt-6 flex items-center justify-between gap-3 text-sm">
        <span className="font-bold">{review.author}</span>
        <span className={cn("font-mono text-[0.7rem]", dark ? "text-white/50" : "text-muted")}>
          {review.relativeTime ? `${review.relativeTime} · ` : ""}Google
        </span>
      </figcaption>
    </figure>
  );
}
