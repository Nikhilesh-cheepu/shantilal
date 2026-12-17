import type { Metadata } from "next";
import { CtaBand } from "@/components/sections/cta-band";
import { DepartmentsDirectory } from "@/components/sections/departments-directory";
import { JsonLd } from "@/components/ui/json-ld";
import { PageHero } from "@/components/ui/page-hero";
import { absoluteUrl } from "@/config/site";
import { roster } from "@/data/departments";
import { breadcrumbSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "21 Specialist Departments in Bagh Amberpet, Hyderabad",
  description:
    "Explore all 21 departments at Shantilal Hospital, Bagh Amberpet — orthopaedics, gynaecology, cardiology, paediatrics, neurology, nephrology, oncology, gastroenterology and more.",
  alternates: { canonical: "/departments" },
};

export default function DepartmentsPage() {
  const items = roster.map((r) => ({
    n: r.n,
    role: r.role,
    blurb: r.blurb,
    icon: r.icon,
    pageSlug: r.pageSlug,
    doctors: r.doctors.map((d) => d.name),
  }));

  return (
    <>
      <PageHero eyebrow="Departments" title={<>21 specialties. <em>One hospital.</em></>}>
        From orthopaedics and maternity to cardiology, neurology and oncology — every department at Shantilal Hospital in
        Bagh Amberpet is staffed by qualified specialists and backed by 24/7 emergency, ICU and diagnostics.
      </PageHero>
      <section className="pb-24">
        <div className="container-page">
          <DepartmentsDirectory items={items} />
        </div>
      </section>
      <CtaBand title="Not sure which doctor to see?" text="Tell us your symptoms — we'll guide you to the right specialist." />
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Departments", path: "/departments" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Departments at Shantilal Hospital",
            itemListElement: roster.map((r) => ({
              "@type": "ListItem",
              position: r.n,
              name: r.role,
              url: absoluteUrl(`/departments/${r.pageSlug}`),
            })),
          },
        ]}
      />
    </>
  );
}
