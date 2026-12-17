import type { Metadata } from "next";
import { Clock, MapPin, Phone } from "lucide-react";
import { AppointmentForm } from "@/components/sections/appointment-form";
import { MapEmbed } from "@/components/sections/map-embed";
import { CtaLink, PhoneText } from "@/components/ui/cta";
import { JsonLd } from "@/components/ui/json-ld";
import { PageHero } from "@/components/ui/page-hero";
import { site } from "@/config/site";
import { breadcrumbSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Contact & Directions — Shivam Road, Bagh Amberpet",
  description:
    "Call, WhatsApp or visit Shantilal Hospital, 2-2-647/25/1 Shivam Road, Bagh Amberpet, Hyderabad 500013. Open 24 hours. Request an appointment online.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="Contact" title={<>Reach us <em>any hour.</em></>}>
        Call, message on WhatsApp, walk in, or request a callback — our team is here 24/7.
      </PageHero>

      <section className="pb-24">
        <div className="container-page grid gap-8 lg:grid-cols-[1fr_1fr]">
          <div className="space-y-6">
            <div data-reveal className="card space-y-6 p-8">
              <div className="flex gap-4">
                <Phone className="mt-1 size-5 shrink-0 text-trust" aria-hidden />
                <div>
                  <p className="eyebrow">24/7 helpline</p>
                  <p className="mt-1 font-mono text-2xl font-bold">
                    <PhoneText placement="contact_page" />
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <MapPin className="mt-1 size-5 shrink-0 text-trust" aria-hidden />
                <div>
                  <p className="eyebrow">Address</p>
                  <address className="mt-1 not-italic leading-relaxed">{site.address.full}</address>
                  <p className="mt-2 text-sm text-muted">{site.landmarks}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <Clock className="mt-1 size-5 shrink-0 text-trust" aria-hidden />
                <div>
                  <p className="eyebrow">Hours</p>
                  <p className="mt-1">Open 24 hours, 7 days a week</p>
                  <p className="mt-1 text-sm text-muted">Emergency, ICU, Operation Theatre, Pharmacy & Diagnostics</p>
                </div>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <CtaLink kind="call" placement="contact_page" />
                <CtaLink kind="whatsapp" placement="contact_page" />
                <CtaLink kind="directions" placement="contact_page" />
              </div>
            </div>
            <MapEmbed className="h-[420px]" />
            <p className="text-sm text-muted">
              Serving {site.serviceAreas.join(", ")}.
            </p>
          </div>

          <div id="book" data-reveal className="card h-fit p-7 sm:p-9 lg:sticky lg:top-28">
            <p className="eyebrow">Appointment request</p>
            <h2 className="display mt-2 text-3xl">Book a visit</h2>
            <AppointmentForm className="mt-6" />
          </div>
        </div>
      </section>

      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Contact", path: "/contact" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ContactPage",
            name: "Contact Shantilal Hospital",
            url: `${site.url}/contact`,
            about: { "@id": `${site.url}/#hospital` },
          },
        ]}
      />
    </>
  );
}
