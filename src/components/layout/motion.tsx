"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Lenis smooth scrolling + every GSAP / ScrollTrigger animation used on the site.
 * Pages stay Server Components and opt in with data attributes:
 *   data-hero            staggered hero entrance
 *   data-reveal          fade/slide up on scroll
 *   data-batch           children animate in batches (cards grids)
 *   data-counter         animated number (data-to, data-decimals, data-suffix)
 *   data-ecg             SVG path drawn like an ECG trace
 *   data-parallax        subtle vertical parallax (value = distance in px)
 */
export function Motion() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  // Smooth scrolling (disabled for reduced motion)
  useEffect(() => {
    if (reducedMotion()) return;
    const lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    lenisRef.current?.scrollTo(0, { immediate: true });
  }, [pathname]);

  useGSAP(
    () => {
      if (reducedMotion()) {
        document.documentElement.classList.remove("gsap-ready");
        return;
      }

      // 1. Hero entrance
      const hero = gsap.utils.toArray<HTMLElement>("[data-hero]");
      if (hero.length) {
        gsap.fromTo(
          hero,
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9, ease: "power3.out", stagger: 0.12, delay: 0.05 },
        );
      }

      // 2. ECG heartbeat line
      gsap.utils.toArray<SVGPathElement>("[data-ecg]").forEach((path) => {
        const length = path.getTotalLength();
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length, opacity: 1 });
        gsap.to(path, { strokeDashoffset: 0, duration: 2.6, ease: "power1.inOut", delay: 0.4, repeat: -1, repeatDelay: 1.2 });
      });

      // 3. Section reveals
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          },
        );
      });

      // 4. Card grids — ScrollTrigger.batch with stagger
      gsap.utils.toArray<HTMLElement>("[data-batch]").forEach((group) => {
        const items = Array.from(group.children) as HTMLElement[];
        gsap.set(items, { y: 40, opacity: 0 });
        ScrollTrigger.batch(items, {
          start: "top 90%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", stagger: 0.09, overwrite: true }),
        });
      });

      // 5. Animated counters
      gsap.utils.toArray<HTMLElement>("[data-counter]").forEach((el) => {
        const to = Number(el.dataset.to ?? "0");
        const decimals = Number(el.dataset.decimals ?? "0");
        const suffix = el.dataset.suffix ?? "";
        const state = { v: 0 };
        el.textContent = `${(0).toFixed(decimals)}${suffix}`;
        gsap.to(state, {
          v: to,
          duration: 1.8,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
          onUpdate: () => {
            el.textContent = `${state.v.toFixed(decimals)}${suffix}`;
          },
          onComplete: () => {
            el.textContent = `${to.toFixed(decimals)}${suffix}`;
          },
        });
      });

      // 6. Parallax
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        const distance = Number(el.dataset.parallax ?? "40");
        gsap.fromTo(
          el,
          { y: -distance },
          {
            y: distance,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });

      // Safety net: images/fonts may shift layout after setup.
      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener("load", refresh, { once: true });
      const t = window.setTimeout(refresh, 600);
      return () => {
        window.clearTimeout(t);
        window.removeEventListener("load", refresh);
      };
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  return null;
}
