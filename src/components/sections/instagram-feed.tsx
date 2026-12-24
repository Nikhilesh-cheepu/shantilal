import Image from "next/image";
import { Play } from "lucide-react";
import { SocialIcon } from "@/components/ui/social-links";
import { site } from "@/config/site";
import { instagramPosts } from "@/lib/instagram";

export async function InstagramFeed() {
  const posts = await instagramPosts(8);
  if (!posts.length) return null;

  return (
    <section className="section" aria-labelledby="instagram-heading">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div data-reveal>
            <p className="eyebrow">On Instagram</p>
            <h2 id="instagram-heading" className="display mt-3 max-w-2xl text-4xl sm:text-5xl">
              Life at <em>Shantilal.</em>
            </h2>
          </div>
          <a
            href={site.social.instagram}
            target="_blank"
            rel="noopener noreferrer"
            data-reveal
            className="btn btn-ghost self-start md:self-auto"
          >
            <SocialIcon name="instagram" className="size-4" /> Follow @shantilal.hospital
          </a>
        </div>

        <ul data-batch className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          {posts.map((p) => (
            <li key={p.id}>
              <a
                href={p.permalink}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block aspect-square overflow-hidden rounded-2xl bg-paper sm:rounded-3xl"
              >
                <Image
                  src={p.image}
                  alt={p.caption ? p.caption.slice(0, 120) : "Shantilal Hospital on Instagram"}
                  fill
                  unoptimized
                  sizes="(min-width: 768px) 25vw, 50vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                {p.isVideo ? (
                  <span className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-black/50 text-white">
                    <Play className="size-4 fill-current" aria-hidden />
                  </span>
                ) : null}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
