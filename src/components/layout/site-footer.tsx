import Link from "next/link";
import { MapPin, Clock } from "lucide-react";
import { PhoneText } from "@/components/ui/cta";
import { LanguageButton } from "@/components/layout/language-switcher";
import { SocialIcon, SocialLinks } from "@/components/ui/social-links";
import { navLinks, site } from "@/config/site";
import { pages } from "@/data/departments";

const channels = [
  { icon: "youtube", href: site.social.youtube, label: "YouTube", handle: "Dr. Anish Kumar Jain", color: "text-[#ff4d6a]" },
  { icon: "instagram", href: site.social.instagram, label: "Instagram", handle: `@${site.social.instagramHandle}`, color: "text-[#f77fb5]" },
  { icon: "instagram", href: site.social.doctorInstagram, label: "Instagram", handle: `@${site.social.doctorInstagramHandle}`, color: "text-[#f77fb5]" },
] as const;

export function SiteFooter() {
  return (
    <footer className="bg-obsidian pb-[calc(6rem+env(safe-area-inset-bottom,0px))] text-white md:pb-[env(safe-area-inset-bottom,0px)]">
      <div className="container-page grid gap-10 py-16 sm:grid-cols-2 sm:gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <p className="text-2xl font-extrabold tracking-tight">Shantilal Hospital</p>
          <p className="mt-1 font-serif text-xl italic text-white/60">Best Multispeciality Hospital</p>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/60">{site.description}</p>
          <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald/15 px-3 py-1.5 font-mono text-[0.7rem] font-bold uppercase tracking-widest text-emerald-soft">
            <span className="size-1.5 rounded-full bg-emerald-soft" /> Open 24 hours
          </p>
          <p className="mt-6 text-sm font-semibold text-white/80">Watch & follow us</p>
          <ul className="mt-3 space-y-2 text-sm">
            {channels.map((s) => (
              <li key={s.href}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-3 rounded-full bg-white/10 py-2 pl-3 pr-5 transition hover:bg-white hover:text-obsidian"
                >
                  <SocialIcon name={s.icon} className={`size-5 ${s.color}`} />
                  <span>
                    <span className="font-semibold">{s.label}</span>{" "}
                    <span translate="no" className="notranslate opacity-70">
                      {s.handle}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <SocialLinks className="mt-4" itemClassName="bg-white/10 text-white hover:bg-white hover:text-obsidian" />
          <LanguageButton
            withLabel
            className="mt-5 min-h-11 rounded-full border border-white/20 px-4 text-sm text-white/90 hover:bg-white hover:text-obsidian"
          />
        </div>

        <nav aria-label="Footer">
          <p className="eyebrow eyebrow-light">Explore</p>
          <ul className="mt-4 space-y-1 text-sm">
            <li>
              <Link href="/" className="inline-block py-1 text-white/80 hover:text-white pointer-coarse:py-2.5">
                Home
              </Link>
            </li>
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-block py-1 text-white/80 hover:text-white pointer-coarse:py-2.5">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/my" className="inline-block py-1 font-semibold text-gold-soft hover:underline pointer-coarse:py-2.5">
                My records (patient login)
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Departments">
          <p className="eyebrow eyebrow-light">Top departments</p>
          <ul className="mt-4 space-y-1 text-sm">
            {pages
              .filter((p) => p.featured)
              .map((p) => (
                <li key={p.slug}>
                  <Link href={`/departments/${p.slug}`} className="inline-block py-1 text-white/80 hover:text-white pointer-coarse:py-2.5">
                    {p.label}
                  </Link>
                </li>
              ))}
            <li>
              <Link href="/departments" className="inline-block py-1 font-semibold text-gold-soft hover:underline pointer-coarse:py-2.5">
                All 21 departments →
              </Link>
            </li>
          </ul>
        </nav>

        <address className="not-italic">
          <p className="eyebrow eyebrow-light">Visit & call</p>
          <p className="mt-4 flex gap-3 text-sm leading-relaxed text-white/80">
            <MapPin className="mt-0.5 size-4 shrink-0 text-gold-soft" aria-hidden />
            <span>{site.address.full}</span>
          </p>
          <p className="mt-3 flex gap-3 text-sm text-white/80">
            <Clock className="mt-0.5 size-4 shrink-0 text-gold-soft" aria-hidden />
            <span>Open 24 hours, 7 days</span>
          </p>
          <p className="mt-5 font-mono text-lg font-bold">
            <PhoneText placement="footer" className="hover:text-gold-soft" />
          </p>
        </address>
      </div>

      <div className="container-page border-t border-white/10 py-6">
        <p className="text-xs leading-relaxed text-white/50">
          Serving {site.serviceAreas.join(" · ")}. Information on this website is for general guidance and does not
          replace medical advice. In an emergency, call us or visit immediately. Procedures and specialist availability
          are subject to clinical assessment.
        </p>
        <p className="mt-3 text-xs text-white/40">© Shantilal Hospital. All rights reserved.</p>
      </div>
    </footer>
  );
}
