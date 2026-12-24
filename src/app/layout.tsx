import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Instrument_Serif, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { AnalyticsProvider } from "@/components/analytics-provider";
import { site } from "@/config/site";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  keywords: [
    "multispeciality hospital in Bagh Amberpet",
    "24 hour hospital Shivam Road Hyderabad",
    "best hospital near Nallakunta Vidyanagar Amberpet",
    "Shantilal Hospital",
  ],
  openGraph: {
    type: "website",
    locale: site.locale,
    siteName: site.name,
    title: site.title,
    description: site.description,
    url: site.url,
    images: [{ url: "/images/hospital-3d.png", width: 1024, height: 1024, alt: "Shantilal Hospital, Bagh Amberpet, Hyderabad" }],
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
    images: ["/images/hospital-3d.png"],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  formatDetection: { telephone: true, address: true },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
  category: "health",
};

export const viewport: Viewport = {
  themeColor: "#F3F1EA",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Enables the pre-hydration hidden state for GSAP reveals (skipped for reduced motion).
// Failsafe: content is force-shown after 4s even if JS/GSAP never loads.
const motionBootstrap = `
(function(){try{
var d=document.documentElement;
if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
d.classList.add('gsap-ready');
setTimeout(function(){d.classList.remove('gsap-ready')},4000);
}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-IN"
      suppressHydrationWarning
      className={`${jakarta.variable} ${instrument.variable} ${jetbrains.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionBootstrap }} />
      </head>
      <body className="flex min-h-dvh flex-col bg-alabaster text-ink">
        {children}
        <Suspense>
          <AnalyticsProvider />
        </Suspense>
      </body>
    </html>
  );
}
