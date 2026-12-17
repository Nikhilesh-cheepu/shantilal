import Link from "next/link";
import { Siren } from "lucide-react";
import { CtaLink } from "@/components/ui/cta";

const items = ["24/7 Emergency", "ICU & Critical Care", "Operation Theatre", "Pharmacy", "Diagnostics"];

export function EmergencyStrip() {
  return (
    <section aria-labelledby="emergency-strip" className="relative overflow-hidden bg-obsidian text-white">
      <div className="pointer-events-none absolute -left-24 top-1/2 size-80 -translate-y-1/2 rounded-full bg-red-600/20 blur-3xl" />
      <div className="container-page relative flex flex-col gap-8 py-14 lg:flex-row lg:items-center lg:justify-between">
        <div data-reveal>
          <p className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.2em] text-red-400">
            <span className="relative grid size-2.5 place-items-center">
              <span className="absolute size-2.5 animate-pulse-ring rounded-full bg-red-500" />
              <span className="size-2 rounded-full bg-red-500" />
            </span>
            Open now · 24 hours
          </p>
          <h2 id="emergency-strip" className="display mt-4 max-w-2xl text-3xl text-white sm:text-5xl">
            Emergency doesn&apos;t wait for <em>morning.</em>
          </h2>
          <ul className="mt-6 flex flex-wrap gap-2">
            {items.map((i) => (
              <li key={i} className="rounded-full border border-white/15 px-4 py-1.5 text-sm text-white/80">
                {i}
              </li>
            ))}
          </ul>
        </div>
        <div data-reveal className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
          <CtaLink kind="call" placement="emergency_strip" variant="btn btn-light">
            <Siren className="size-4 text-red-600" aria-hidden />
            Call Emergency Line
          </CtaLink>
          <Link href="/emergency" className="btn btn-ghost-light">
            What we treat 24/7
          </Link>
        </div>
      </div>
    </section>
  );
}
