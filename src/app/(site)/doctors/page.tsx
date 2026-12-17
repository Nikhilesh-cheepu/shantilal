import type { Metadata } from "next";
import Image from "next/image";
import { CtaBand } from "@/components/sections/cta-band";
import { DoctorsDirectory } from "@/components/sections/doctors-directory";
import { JsonLd } from "@/components/ui/json-ld";
import { PageHero } from "@/components/ui/page-hero";
import { allDoctors, roster } from "@/data/departments";
import { breadcrumbSchema, physiciansSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Our Doctors — 21 Departments, Qualified Specialists",
  description:
    "Meet the specialist doctors of Shantilal Hospital, Bagh Amberpet, Hyderabad — orthopaedics, gynaecology, cardiology, neurology, nephrology, oncology and more, with full qualifications.",
  alternates: { canonical: "/doctors" },
};

export default function DoctorsPage() {
  const roles = Array.from(new Set(allDoctors.map((d) => d.role)));
  return (
    <>
      <PageHero eyebrow="Doctors" title={<>Specialists you can <em>trust.</em></>}>
        The complete roster across all {roster.length} departments, with qualifications exactly as listed by the hospital.
      </PageHero>

      <section className="pb-20">
        <div className="container-page">
          <DoctorsDirectory
            doctors={allDoctors.map(({ name, qualifications, role, pageSlug, icon }) => ({ name, qualifications, role, pageSlug, icon }))}
            roles={roles}
          />

          <figure data-reveal className="mt-16 overflow-hidden rounded-3xl border border-line bg-white p-3">
            <Image
              src="/images/doctors-roster-banner.jpg"
              alt="Official Shantilal Hospital doctors and departments roster"
              width={1024}
              height={254}
              sizes="(min-width: 1280px) 1200px, 100vw"
              className="h-auto w-full rounded-2xl"
            />
            <figcaption className="px-3 pt-3 pb-1 text-center font-mono text-xs text-muted">
              Official roster banner — Shantilal Hospital
            </figcaption>
          </figure>
        </div>
      </section>

      <CtaBand title="Want to see a specific doctor?" text="Call us to confirm today's availability before you travel." />
      <JsonLd
        data={[
          physiciansSchema(),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Doctors", path: "/doctors" },
          ]),
        ]}
      />
    </>
  );
}
