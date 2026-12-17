import type { Metadata } from "next";
import Image from "next/image";
import { ExternalLink } from "lucide-react";
import { CtaBand } from "@/components/sections/cta-band";
import { ReviewCard, Stars } from "@/components/sections/review-card";
import { ReviewsMarquee } from "@/components/sections/reviews-marquee";
import { JsonLd } from "@/components/ui/json-ld";
import { PageHero } from "@/components/ui/page-hero";
import { site } from "@/config/site";
import { getReviews, mergeForDisplay } from "@/lib/reviews";
import { breadcrumbSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Patient Reviews — Verified Google Reviews",
  description:
    "Read verified Google reviews of Shantilal Hospital, Bagh Amberpet, Hyderabad — real patient stories in English, Hindi and Telugu about orthopaedics, delivery, dengue care and more.",
  alternates: { canonical: "/reviews" },
};

export default async function ReviewsPage() {
  const reviews = await getReviews();
  const display = mergeForDisplay(reviews);

  return (
    <>
      <PageHero eyebrow="Google Reviews hub" title={<>Told by the <em>families we&apos;ve treated.</em></>} dark>
        <span className="flex flex-wrap items-center gap-4">
          <span className="font-mono text-5xl font-bold text-gold-soft">{reviews.rating.toFixed(1)}</span>
          <span className="flex flex-col gap-1">
            <Stars n={5} />
            <span className="text-sm text-white/60">
              {reviews.source === "google" && reviews.userRatingCount
                ? `${reviews.userRatingCount} Google reviews`
                : "Verified Google reviews"}
            </span>
          </span>
        </span>
        <a
          href={site.maps.shortUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-light mt-8"
        >
          See all on Google <ExternalLink className="size-4" aria-hidden />
        </a>
      </PageHero>

      <section className="overflow-hidden bg-obsidian pb-20 text-white">
        <ReviewsMarquee reviews={display} />
      </section>

      <section className="section" aria-labelledby="stories-grid">
        <div className="container-page">
          <h2 id="stories-grid" data-reveal className="display text-3xl sm:text-5xl">
            Every story, <em>in full.</em>
          </h2>
          <p data-reveal className="mt-4 max-w-2xl text-muted">
            Excerpts from verified Google reviews, shown in the reviewer&apos;s own language. The original review cards are
            below.
          </p>
          <div data-batch className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {display.map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-paper/50 py-20 sm:py-28" aria-labelledby="proof-heading">
        <div className="container-page">
          <p className="eyebrow">Proof</p>
          <h2 id="proof-heading" data-reveal className="display mt-3 text-3xl sm:text-5xl">
            Original Google <em>review cards.</em>
          </h2>
          <div data-batch className="mt-12 grid items-start gap-5 md:grid-cols-2">
            {reviews.verifiedReviews
              .filter((r) => r.image)
              .map((r) => (
                <figure key={r.id} className="overflow-hidden rounded-3xl border border-line bg-[#0f0f10]">
                  <Image
                    src={r.image!}
                    alt={`Verified Google review of Shantilal Hospital by ${r.author}`}
                    width={r.imageWidth ?? 970}
                    height={r.imageHeight ?? 300}
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="h-auto w-full"
                  />
                </figure>
              ))}
          </div>
        </div>
      </section>

      <CtaBand title="Join the families who trust us." />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Reviews", path: "/reviews" },
        ])}
      />
      {/* aggregateRating only when it is live, verified data from Google Places */}
      {reviews.source === "google" && reviews.userRatingCount ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Hospital",
            "@id": `${site.url}/#hospital`,
            name: site.name,
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: reviews.rating,
              reviewCount: reviews.userRatingCount,
              bestRating: 5,
            },
          }}
        />
      ) : null}
    </>
  );
}
