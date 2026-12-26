import { CtaLink } from "@/components/ui/cta";

/** Sticky bottom bar — mobile only. Three instant-conversion actions. */
export function MobileActionBar() {
  return (
    <div
      role="region"
      aria-label="Quick contact"
      className="mobile-bar hide-while-typing fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-obsidian/95 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] backdrop-blur-xl md:hidden"
    >
      <div className="grid grid-cols-3 gap-2">
        <CtaLink kind="call" placement="mobile_bar" variant="btn btn-primary !px-3 !py-3 text-[0.8rem]">
          Call Now
        </CtaLink>
        <CtaLink kind="whatsapp" placement="mobile_bar" variant="btn btn-whatsapp !px-3 !py-3 text-[0.8rem]">
          WhatsApp
        </CtaLink>
        <CtaLink kind="directions" placement="mobile_bar" variant="btn btn-light !px-3 !py-3 text-[0.8rem]">
          Directions
        </CtaLink>
      </div>
    </div>
  );
}
