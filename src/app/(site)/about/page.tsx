import type { Metadata } from "next";
import Image from "next/image";
import { BedDouble, Microscope, Scissors, ShieldCheck } from "lucide-react";
import { CtaBand } from "@/components/sections/cta-band";
import { JsonLd } from "@/components/ui/json-ld";
import { PageHero } from "@/components/ui/page-hero";
import { site } from "@/config/site";
import { breadcrumbSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "About Shantilal Hospital — Honest Multispeciality Care in Amberpet",
  description:
    "Shantilal Hospital on Shivam Road, Bagh Amberpet — a 24/7 multispeciality hospital built on honest care, transparent budgets, in-house diagnostics and a 24/7 operation theatre.",
  alternates: { canonical: "/about" },
};

const pillars = [
  {
    icon: ShieldCheck,
    title: "Honest care",
    text: "We recommend only the investigations and procedures a patient truly needs, and we explain why — in plain language.",
  },
  {
    icon: Scissors,
    title: "24/7 operation theatre",
    text: "Planned and emergency surgery across orthopaedics, obstetrics, general and laparoscopic surgery, with anaesthesia and ICU backup.",
  },
  {
    icon: Microscope,
    title: "In-house diagnostics",
    text: "Radiology, pathology and pharmacy under the same roof, so reports reach your doctor quickly.",
  },
  {
    icon: BedDouble,
    title: "Comfortable inpatient rooms",
    text: "A homely atmosphere with attentive nursing — a quality our patients mention again and again in their reviews.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About us" title={<>A neighbourhood hospital with <em>big-hospital depth.</em></>}>
        Shantilal Hospital serves Bagh Amberpet, Nallakunta, Vidyanagar, Tilaknagar, DD Colony, Kachiguda and the Osmania
        University area — day and night.
      </PageHero>

      <section className="pb-20">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <div data-reveal className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem]">
            <Image
              src="/images/editorial/doctor-hands.jpg"
              alt="A doctor's steady hands holding an elderly patient's hand"
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
              data-parallax="0"
            />
          </div>
          <div>
            <p data-reveal className="eyebrow">Our philosophy</p>
            <h2 data-reveal className="display mt-3 text-4xl sm:text-5xl">
              Care that treats you <em>like family.</em>
            </h2>
            <div data-reveal className="mt-6 space-y-4 text-lg leading-relaxed text-muted">
              <p>
                Patients often reach us after a first opinion elsewhere, sometimes in the middle of an emergency. What
                they tell us they value most is simple: a doctor who listens, explains the condition clearly and doesn&apos;t
                order tests or procedures that aren&apos;t needed.
              </p>
              <p>
                That is the standard we hold ourselves to — honest advice, transparent budgets and a team that stays
                with you from the first consultation to recovery and physiotherapy.
              </p>
            </div>
            <p data-reveal className="mt-8 text-sm text-muted">
              {site.address.full}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-obsidian py-20 text-white sm:py-28">
        <div className="container-page">
          <h2 data-reveal className="display max-w-2xl text-3xl text-white sm:text-5xl">
            Built for <em>emergencies and everyday health.</em>
          </h2>
          <div data-batch className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((p) => (
              <div key={p.title} className="rounded-3xl border border-white/10 bg-white/[0.04] p-7">
                <p.icon className="size-7 text-gold-soft" aria-hidden />
                <h3 className="mt-5 text-lg font-extrabold">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-page grid items-center gap-10 md:grid-cols-2">
          <div data-reveal className="relative aspect-[3/4] max-h-[560px] overflow-hidden rounded-[2.5rem]">
            <Image
              src="/images/editorial/child-parent.jpg"
              alt="A happy five-year-old child with their mother"
              fill
              sizes="(min-width: 768px) 40vw, 100vw"
              className="object-cover"
            />
          </div>
          <div data-reveal>
            <h2 className="display text-3xl sm:text-4xl">
              From newborns to <em>our elders.</em>
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted">
              With paediatrics, maternity, general medicine, surgery, cardiology, neurology, nephrology, oncology and
              more, one hospital can look after every generation of your family.
            </p>
          </div>
        </div>
      </section>

      <CtaBand />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
    </>
  );
}
