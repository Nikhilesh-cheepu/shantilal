"use client";

import { useEffect, useRef } from "react";

/** Number that counts up from 0 when it scrolls into view. Server HTML holds the final value. */
export function CountUp({ to, decimals = 0, suffix = "", duration = 1800 }: { to: number; decimals?: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const format = (v: number) => `${v.toFixed(decimals)}${suffix}`;
    let frame = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          el.textContent = format(to * (1 - Math.pow(1 - t, 3)));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = format(to);
    };
  }, [to, decimals, suffix, duration]);

  return <span ref={ref}>{`${to.toFixed(decimals)}${suffix}`}</span>;
}
