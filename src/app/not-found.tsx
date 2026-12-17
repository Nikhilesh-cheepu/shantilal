import Link from "next/link";
import { MobileActionBar } from "@/components/layout/mobile-action-bar";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="container-page flex min-h-[70vh] flex-col items-start justify-center pt-24">
        <p className="eyebrow">404</p>
        <h1 className="display mt-3 text-5xl sm:text-7xl">
          Page not <em>found.</em>
        </h1>
        <p className="mt-4 text-muted">For emergencies, call us right away — we&apos;re open 24 hours.</p>
        <Link href="/" className="btn btn-dark mt-8">
          Back to home
        </Link>
      </main>
      <SiteFooter />
      <MobileActionBar />
    </>
  );
}
