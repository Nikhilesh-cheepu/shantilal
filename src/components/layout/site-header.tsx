"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Phone, UserRound, X } from "lucide-react";
import { useEffect, useState } from "react";
import { LanguageButton } from "@/components/layout/language-switcher";
import { StaffSwitch } from "@/components/staff/staff-hint";
import { SocialIcon, SocialLinks } from "@/components/ui/social-links";
import { navLinks, site } from "@/config/site";
import { trackConversion, trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const headerSocials = [
  { key: "instagram", label: "Instagram", href: site.social.instagram, color: "text-[#d62976]" },
  { key: "youtube", label: "YouTube", href: site.social.youtube, color: "text-[#ff0033]" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={cn(
        "pt-safe fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled || open ? "bg-alabaster/90 shadow-[0_1px_0_var(--line)] backdrop-blur-xl" : "bg-transparent",
      )}
    >
      <div className="container-page flex h-16 items-center justify-between sm:h-20">
        <Link href="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <span className="relative size-10 overflow-hidden rounded-full border border-line bg-white sm:size-11">
            <Image src="/images/hospital-3d.png" alt="" fill sizes="44px" className="object-cover" loading="eager" />
          </span>
          <span className="whitespace-nowrap leading-tight">
            <span translate="no" className="notranslate block text-[1.05rem] font-extrabold tracking-tight">
              Shantilal Hospital
            </span>
            <span className="eyebrow block !text-[0.6rem]">Bagh Amberpet · 24/7</span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {navLinks.map((l) => {
            const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex items-center rounded-full px-3 py-2 text-sm font-semibold transition-colors hover:bg-ink/5 pointer-coarse:min-h-11 xl:px-3.5",
                  active ? "text-ink" : "text-muted",
                  l.href === "/emergency" && "text-red-700",
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden h-11 shrink-0 items-center rounded-full border border-line bg-white px-1 md:flex lg:hidden xl:flex">
            {headerSocials.map((s) => (
              <a
                key={s.key}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Shantilal Hospital on ${s.label}`}
                title={s.label}
                onClick={() => trackEvent("social_click", { platform: s.key, placement: "header", page_path: pathname })}
                className="grid size-9 place-items-center rounded-full transition hover:bg-ink/5"
              >
                <SocialIcon name={s.key} className={cn("size-[1.1rem]", s.color)} />
              </a>
            ))}
          </div>
          <LanguageButton className="min-h-11 min-w-11 rounded-full border border-line bg-white px-3 text-sm hover:border-ink/20" />
          <StaffSwitch />
          <Link
            href="/my"
            aria-label="My records"
            title="My records"
            className="hidden size-11 shrink-0 items-center justify-center rounded-full border border-line bg-white hover:border-ink/20 md:inline-flex"
          >
            <UserRound className="size-4" aria-hidden />
          </Link>
          <a
            href={`tel:${site.phone.tel}`}
            onClick={() => trackConversion("call", { placement: "header" })}
            aria-label={`Call ${site.phone.display}`}
            className="btn btn-dark hidden whitespace-nowrap !px-5 !py-2.5 sm:inline-flex lg:!px-3.5 xl:!px-5 pointer-coarse:min-h-11"
          >
            <Phone className="size-4" aria-hidden />
            <span className="lg:hidden xl:inline">{site.phone.display}</span>
          </a>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
            className="grid size-11 place-items-center rounded-full border border-line bg-white lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        hidden={!open}
        className="container-page h-[calc(100dvh-4rem-env(safe-area-inset-top,0px))] overflow-y-auto overscroll-contain bg-alabaster pb-[calc(2.5rem+env(safe-area-inset-bottom,0px))] sm:h-[calc(100dvh-5rem-env(safe-area-inset-top,0px))] lg:hidden"
      >
        <nav aria-label="Mobile" className="flex flex-col short:grid short:grid-cols-2 short:gap-x-8">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="border-b border-line py-5 text-3xl font-extrabold tracking-tight short:py-3 short:text-xl"
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/my"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 border-b border-line py-5 text-3xl font-extrabold tracking-tight text-teal-700 short:py-3 short:text-xl"
          >
            <UserRound className="size-7 short:size-5" aria-hidden /> My records
          </Link>
          <StaffSwitch big onClick={() => setOpen(false)} />
        </nav>
        <SocialLinks className="mt-6 short:mt-3" itemClassName="border border-line bg-white text-ink" />
        <p className="eyebrow mt-8 short:mt-4">Open 24 hours</p>
        <a
          href={`tel:${site.phone.tel}`}
          onClick={() => trackConversion("call", { placement: "mobile_menu" })}
          className="mt-2 inline-flex min-h-11 items-center font-mono text-xl font-bold"
        >
          {site.phone.display}
        </a>
      </div>
    </header>
  );
}
