import { SocialIcon } from "@/components/ui/social-links";
import { site } from "@/config/site";
import { instagramReels } from "@/data/instagram";
import { youtubeVideos } from "@/lib/youtube";
import { YouTubeShort } from "./youtube-short";

/** Latest YouTube uploads (free channel feed) and hand-picked Instagram reels, with follow buttons. */
export async function SocialVideos() {
  const videos = await youtubeVideos(site.social.youtubeChannelId, 10);

  return (
    <section className="section overflow-hidden" aria-labelledby="videos-heading">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div data-reveal>
            <p className="eyebrow">Watch & follow</p>
            <h2 id="videos-heading" className="display mt-3 max-w-2xl text-4xl sm:text-5xl">
              Health tips from <em>our doctors.</em>
            </h2>
            <p className="mt-4 max-w-xl text-muted">
              Short videos on knee pain, fractures, women&apos;s health and everyday care, straight from Shantilal
              Hospital.
            </p>
          </div>
          <div data-reveal className="flex flex-wrap gap-2 self-start md:self-auto">
            <a href={site.social.youtube} target="_blank" rel="noopener noreferrer" className="btn btn-dark">
              <SocialIcon name="youtube" className="size-4 text-[#ff0033]" /> Subscribe on YouTube
            </a>
            <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              <SocialIcon name="instagram" className="size-4" /> Follow on Instagram
            </a>
          </div>
        </div>

        {videos.length ? (
          <div className="mt-12">
            <h3 className="flex items-center gap-2 text-lg font-bold">
              <SocialIcon name="youtube" className="size-5 text-[#ff0033]" /> Latest on YouTube
            </h3>
            <ul className="no-scrollbar -mx-4 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:gap-4 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
              {videos.map((v) => (
                <li key={v.id} className="w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-auto">
                  <YouTubeShort id={v.id} title={v.title} isShort={v.isShort} />
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-12">
          <h3 className="flex flex-wrap items-center gap-x-2 gap-y-1 text-lg font-bold">
            <SocialIcon name="instagram" className="size-5 text-[#d62976]" /> On Instagram
            <a
              href={site.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-muted underline-offset-4 hover:underline"
            >
              @{site.social.instagramHandle}
            </a>
            <span className="text-sm text-muted">·</span>
            <a
              href={site.social.doctorInstagram}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-muted underline-offset-4 hover:underline"
            >
              @{site.social.doctorInstagramHandle}
            </a>
          </h3>
          <ul className="no-scrollbar -mx-4 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:gap-4 lg:mx-0 lg:px-0">
            {instagramReels.map((code) => (
              <li
                key={code}
                className="h-[560px] w-[300px] shrink-0 snap-start overflow-hidden rounded-2xl border border-line bg-white sm:rounded-3xl"
              >
                <iframe
                  src={`https://www.instagram.com/reel/${code}/embed/`}
                  title="Shantilal Hospital reel on Instagram"
                  loading="lazy"
                  scrolling="no"
                  allow="encrypted-media; picture-in-picture; fullscreen"
                  className="h-[700px] w-full border-0"
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
