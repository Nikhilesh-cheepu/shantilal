import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ChevronRight } from "lucide-react";
import { AppointmentForm } from "@/components/sections/appointment-form";
import { CtaBand } from "@/components/sections/cta-band";
import { DepartmentCard } from "@/components/sections/department-card";
import { DoctorCard } from "@/components/sections/doctor-card";
import { FaqList } from "@/components/sections/faq-list";
import { CtaLink } from "@/components/ui/cta";
import { DeptIcon } from "@/components/ui/dept-icon";
import { JsonLd } from "@/components/ui/json-ld";
import { Breadcrumbs } from "@/components/ui/page-hero";
import { doctorSlug, getPage, getRosterForPage, pages, roster } from "@/data/departments";
import { breadcrumbSchema, departmentSchema, faqSchema } from "@/lib/schema";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return pages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getPage(slug);
  if (!page) return {};
  return {
    title: { absolute: `${page.metaTitle} | Shantilal Hospital` },
    description: page.metaDescription,
    keywords: page.keywords,
    alternates: { canonical: `/departments/${page.slug}` },
    openGraph: { title: page.metaTitle, description: page.metaDescription, url: `/departments/${page.slug}` },
  };
}

export default async function DepartmentPage({ params }: Props) {
  const { slug } = await params;
  const page = getPage(slug);
  if (!page) notFound();

  const entries = getRosterForPage(page.slug);
  const related = pages.filter((p) => p.slug !== page.slug).slice(0, 3);

  return (
    <>
      <section className="relative overflow-hidden pt-32 pb-16 sm:pt-40 sm:pb-24 short:pt-24 short:pb-10">
        <div className="pointer-events-none absolute -right-32 -top-32 size-[520px] rounded-full bg-trust/10 blur-3xl" />
        <div className="container-page relative grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <Breadcrumbs
              items={[
                { name: "Home", href: "/" },
                { name: "Departments", href: "/departments" },
                { name: page.label },
              ]}
            />
            <span data-hero className="grid size-14 place-items-center rounded-2xl bg-obsidian text-white">
              <DeptIcon name={page.icon} className="size-7" />
            </span>
            <h1 data-hero className="display mt-6 text-4xl sm:text-6xl">
              {page.title}
            </h1>
            <p data-hero className="mt-4 font-serif text-2xl italic text-trust sm:text-3xl">
              {page.headline}
            </p>
            <p data-hero className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
              {page.intro}
            </p>
            <div data-hero className="mt-8 flex flex-col gap-3 sm:flex-row">
              <CtaLink kind="call" placement={`dept_${page.slug}_hero`} />
              <CtaLink
                kind="whatsapp"
                placement={`dept_${page.slug}_hero`}
                message={`Hello Shantilal Hospital, I would like to book an appointment for ${page.label}.`}
              />
            </div>
          </div>
          <div data-hero className="rounded-3xl bg-obsidian p-7 text-white">
            <p className="eyebrow eyebrow-light">Your doctors</p>
            <ul className="mt-4 space-y-4">
              {entries.flatMap((e) =>
                e.doctors.map((d) => (
                  <li key={d.name} className="border-b border-white/10 pb-4 last:border-0 last:pb-0">
                    <p className="font-bold">{d.name}</p>
                    <p className="mt-0.5 font-mono text-xs text-white/60">
                      {e.role}
                      {d.qualifications ? ` · ${d.qualifications}` : ""}
                    </p>
                  </li>
                )),
              )}
            </ul>
            <p className="mt-6 inline-flex items-center gap-2 font-mono text-[0.68rem] font-bold uppercase tracking-widest text-emerald-soft">
              <span className="size-1.5 rounded-full bg-emerald-soft" /> 24/7 emergency available
            </p>
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="container-page grid gap-6 md:grid-cols-2">
          <div data-reveal className="card p-8">
            <p className="eyebrow">Symptoms we treat</p>
            <ul className="mt-5 space-y-3">
              {page.symptoms.map((s) => (
                <li key={s} className="flex gap-3 leading-relaxed">
                  <Check className="mt-1 size-4 shrink-0 text-emerald" aria-hidden />
                  {s}
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal className="card bg-obsidian p-8 text-white [border-color:transparent]">
            <p className="eyebrow eyebrow-light">Procedures & services</p>
            <ul className="mt-5 space-y-3">
              {page.procedures.map((s) => (
                <li key={s} className="flex gap-3 leading-relaxed text-white/85">
                  <ChevronRight className="mt-1 size-4 shrink-0 text-gold-soft" aria-hidden />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-paper/50 py-20" aria-labelledby="dept-doctors">
        <div className="container-page">
          <h2 id="dept-doctors" data-reveal className="display text-3xl sm:text-4xl">
            Meet the <em>doctors.</em>
          </h2>
          <div data-batch className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {entries.flatMap((e) =>
              e.doctors.map((d) => (
                <DoctorCard
                  key={d.name}
                  id={doctorSlug(d.name)}
                  name={d.name}
                  qualifications={d.qualifications || "Department"}
                  role={e.role}
                  icon={e.icon}
                />
              )),
            )}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="dept-faq">
        <div className="container-page grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <h2 id="dept-faq" data-reveal className="display text-3xl sm:text-4xl">
              Frequently asked <em>questions.</em>
            </h2>
            <div data-reveal className="mt-8">
              <FaqList faqs={page.faqs} />
            </div>
          </div>
          <div id="book" data-reveal className="card h-fit self-start p-7 lg:sticky lg:top-28">
            <p className="eyebrow">Book with {page.label}</p>
            <h2 className="display mt-2 text-2xl">Request a callback</h2>
            <AppointmentForm
              className="mt-5"
              defaultDepartment={doctorSlug(entries[0]?.role ?? "general")}
            />
          </div>
        </div>
      </section>

      <section className="pb-24">
        <div className="container-page">
          <h2 data-reveal className="display text-2xl sm:text-3xl">
            Other departments
          </h2>
          <div data-batch className="mt-8 grid gap-5 md:grid-cols-3">
            {related.map((p) => (
              <DepartmentCard key={p.slug} href={`/departments/${p.slug}`} title={p.label} blurb={p.headline} icon={p.icon} />
            ))}
          </div>
          <Link href="/departments" className="mt-8 inline-flex items-center font-semibold underline underline-offset-4 pointer-coarse:min-h-11">
            See all {roster.length} departments
          </Link>
        </div>
      </section>

      <CtaBand />

      <JsonLd
        data={[
          faqSchema(page.faqs),
          departmentSchema(page),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Departments", path: "/departments" },
            { name: page.label, path: `/departments/${page.slug}` },
          ]),
        ]}
      />
    </>
  );
}
