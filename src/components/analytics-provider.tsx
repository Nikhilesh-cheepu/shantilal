"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { GADS_ID, GA_ID, isPrivatePath } from "@/lib/analytics";
import { captureAttribution } from "@/lib/attribution";

/** Loads gtag.js once for GA4 and/or Google Ads and sends SPA page_view events. */
export function AnalyticsProvider() {
  const pathname = usePathname();
  const primary = GA_ID || GADS_ID;
  const isPrivate = isPrivatePath(pathname);
  const first = useRef(true);

  useEffect(() => {
    if (!isPrivate) captureAttribution();
  }, [pathname, isPrivate]);

  useEffect(() => {
    // The initial page view is sent by gtag('config'); only report client-side navigations.
    if (first.current) {
      first.current = false;
      return;
    }
    if (!primary || isPrivate || typeof window.gtag !== "function") return;
    window.gtag("event", "page_view", { page_path: pathname, page_location: window.location.href });
  }, [pathname, primary, isPrivate]);

  if (!primary || isPrivate) return null;

  return (
    <>
      {/* The small queue is set up right away so early clicks/calls are kept; the ~350 KB library waits until the page has loaded. */}
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${primary}`} strategy="lazyOnload" />
      <Script id="gtag-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          ${GA_ID ? `gtag('config', '${GA_ID}');` : ""}
          ${GADS_ID ? `gtag('config', '${GADS_ID}');` : ""}
        `}
      </Script>
    </>
  );
}
