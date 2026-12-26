"use client";

import { site } from "@/config/site";
import { CtaLink } from "@/components/ui/cta";
import { SocialIcon } from "@/components/ui/social-links";
import { trackEvent } from "@/lib/analytics";

const item = "btn min-w-0 overflow-hidden !flex-col !gap-1 !rounded-2xl !px-0.5 !py-2 leading-tight";

function Label({ children }: { children: string }) {
  return <span className="block w-full truncate text-center text-[clamp(0.56rem,2.7vw,0.7rem)]">{children}</span>;
}

const socials = [
  { key: "instagram", label: "Instagram", href: site.social.instagram, color: "text-[#f77fb5]" },
  { key: "youtube", label: "YouTube", href: site.social.youtube, color: "text-[#ff4d6a]" },
] as const;

/** Sticky bottom bar — mobile only. Contact actions plus the hospital's Instagram and YouTube. */
export function MobileActionBar() {
  return (
    <div
      role="region"
      aria-label="Quick contact"
      className="mobile-bar hide-while-typing fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-obsidian/95 pt-2 pb-[max(0.6rem,env(safe-area-inset-bottom))] pl-[max(0.375rem,env(safe-area-inset-left))] pr-[max(0.375rem,env(safe-area-inset-right))] backdrop-blur-xl md:hidden"
    >
      <div className="grid grid-cols-5 gap-1">
        <CtaLink kind="call" placement="mobile_bar" variant={`${item} btn-primary`}>
          <Label>Call</Label>
        </CtaLink>
        <CtaLink kind="whatsapp" placement="mobile_bar" variant={`${item} btn-whatsapp`}>
          <Label>WhatsApp</Label>
        </CtaLink>
        <CtaLink kind="directions" placement="mobile_bar" variant={`${item} btn-light`}>
          <Label>Directions</Label>
        </CtaLink>
        {socials.map((s) => (
          <a
            key={s.key}
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Shantilal Hospital on ${s.label}`}
            onClick={() => trackEvent("social_click", { platform: s.key, placement: "mobile_bar", page_path: window.location.pathname })}
            className={`${item} border border-white/15 bg-white/10 text-white hover:bg-white/20`}
          >
            <SocialIcon name={s.key} className={`size-4 shrink-0 ${s.color}`} />
            <Label>{s.label}</Label>
          </a>
        ))}
      </div>
    </div>
  );
}
