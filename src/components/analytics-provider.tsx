"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { GADS_ID, GA_ID } from "@/lib/analytics";

/** Loads gtag.js once for GA4 and/or Google Ads and sends SPA page_view events. */
export function AnalyticsProvider() {
  const pathname = usePathname();
  const primary = GA_ID || GADS_ID;
  const first = useRef(true);

  useEffect(() => {
    // The initial page view is sent by gtag('config'); only report client-side navigations.
    if (first.current) {
      first.current = false;
      return;
    }
    if (!primary || typeof window.gtag !== "function") return;
    window.gtag("event", "page_view", { page_path: pathname, page_location: window.location.href });
  }, [pathname, primary]);

  if (!primary) return null;

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${primary}`} strategy="afterInteractive" />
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
