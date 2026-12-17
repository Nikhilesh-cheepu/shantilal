import { site } from "@/config/site";
import { cn } from "@/lib/utils";

export function MapEmbed({ className }: { className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-3xl border border-line bg-paper", className)}>
      <iframe
        title="Shantilal Hospital on Google Maps — Shivam Road, Bagh Amberpet, Hyderabad"
        src={site.maps.embedUrl}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="h-full min-h-[360px] w-full border-0 grayscale-[0.25]"
      />
    </div>
  );
}
