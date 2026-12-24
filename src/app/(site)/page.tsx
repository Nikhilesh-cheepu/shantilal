import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, HandCoins, ShieldCheck, Stethoscope } from "lucide-react";
import { AppointmentForm } from "@/components/sections/appointment-form";
import { DepartmentCard } from "@/components/sections/department-card";
import { DoctorCard } from "@/components/sections/doctor-card";
import { EmergencyStrip } from "@/components/sections/emergency-strip";
import { FaqList } from "@/components/sections/faq-list";
import { InstagramFeed } from "@/components/sections/instagram-feed";
import { MapEmbed } from "@/components/sections/map-embed";
import { ReviewsMarquee } from "@/components/sections/reviews-marquee";
import { TrustCounters } from "@/components/sections/trust-counters";
import { CtaLink, PhoneText } from "@/components/ui/cta";
import { JsonLd } from "@/components/ui/json-ld";
import { site } from "@/config/site";
import { allDoctors, doctorSlug, featuredPages, getRosterForPage } from "@/data/departments";
import { getReviews, mergeForDisplay } from "@/lib/reviews";
import { faqSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: { absolute: site.title },
  description:
    "24/7 multispeciality hospital in Bagh Amberpet, Hyderabad. Emergency, ICU, OT, orthopaedics, normal & painless delivery, cardiology, paediatrics and 21 departments on Shivam Road.",
  alternates: { canonical: "/" },
};

const homeFaqs = [
  {
    q: "Is Shantilal Hospital open 24 hours?",
    a: "Yes. Emergency, ICU, operation theatre, pharmacy and diagnostics operate 24/7 at Shivam Road, Bagh Amberpet.",
  },
  {
    q: "Where is Shantilal Hospital located?",
    a: `We are at ${site.address.full}, near Mee Seva Centre and Balaji Poonamchand Mithai Bandar, close to Nallakunta, Vidyanagar, Tilaknagar, DD Colony and Kachiguda.`,
  },
  {
    q: "How many specialist departments does the hospital have?",
    a: "Shantilal Hospital has 21 departments — from orthopaedics, gynaecology, paediatrics and cardiology to neurology, nephrology, oncology, gastroenterology, plastic surgery, radiology, pathology and physiotherapy.",
  },
  {
    q: "How do I book an appointment?",
    a: "Call us, message us on WhatsApp or submit the callback form on this page. Walk-ins are always welcome.",
  },
  {
    q: "Do you recommend unnecessary tests?",
    a: "No. Our approach is honest care — only the investigations and procedures that are clinically needed, with transparent budgets explained upfront.",
  },
];

const whyPoints = [
  {
    icon: ShieldCheck,
    title: "Honest care, no unnecessary tests",
    text: "Patients tell us they came because we explain clearly and only recommend what is needed.",
  },
  {
    icon: HandCoins,
    title: "Transparent budgets",
    text: "We explain the plan and the likely budget upfront, so you can decide with confidence.",
  },
  {
    icon: Stethoscope,
    title: "Everything under one roof",
    text: "Emergency, ICU, 24/7 operation theatre, pharmacy, in-house diagnostics and physiotherapy.",
  },
  {
    icon: BadgeCheck,
    title: "Homely, family atmosphere",
    text: "“The hospital has a homely atmosphere,” writes one Google reviewer. We take that seriously.",
  },
];

const leadDoctorNames = ["Dr. Anish Kumar Jain", "Dr. M. Mounika", "Dr. Rajeev Garg", "Dr. D. Kamala"];

export default async function HomePage() {
  const reviews = await getReviews();
  const display = mergeForDisplay(reviews);
  const leadDoctors = leadDoctorNames.map((n) => allDoctors.find((d) => d.name === n)!).filter(Boolean);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden pt-28 sm:pt-36 lg:pt-[clamp(6.5rem,16svh,9rem)] short:pt-24">
        <div className="pointer-events-none absolute -right-40 -top-40 size-[640px] rounded-full bg-trust/10 blur-3xl" />
        <div className="container-page relative grid items-center gap-12 pb-12 lg:grid-cols-[1.15fr_0.85fr] lg:pb-20 short:grid-cols-[1.5fr_1fr] short:gap-8 short:pb-10">
          <div>
            <p data-hero className="eyebrow inline-flex items-center gap-2">
              <span className="size-2 rounded-full bg-emerald-soft" />
              Bagh Amberpet · Hyderabad · Open 24 hours
            </p>
            <h1 data-hero className="display mt-5 text-[2.6rem] sm:text-6xl lg:text-[clamp(3rem,8.5svh,4.5rem)]">
              24/7 Multispeciality Care in Bagh Amberpet — Caring for Your Family, <em>Like Our Own.</em>
            </h1>
            <p data-hero className="mt-6 max-w-xl text-lg leading-relaxed text-muted short:mt-3 short:text-base">
              Emergency, ICU, operation theatre, diagnostics and 21 specialist departments on Shivam Road — with honest
              advice and no unnecessary tests.
            </p>
            <div data-hero className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap short:mt-5">
              <CtaLink kind="call" placement="hero" />
              <CtaLink kind="whatsapp" placement="hero" />
              <Link href="/contact#book" className="btn btn-ghost">
                Book Appointment <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>

          <div data-hero className="relative mx-auto w-full max-w-md lg:max-w-[min(100%,62svh)] short:max-w-[16rem]">
            <div className="relative aspect-square overflow-hidden rounded-[2.5rem] border border-line bg-white shadow-[0_40px_80px_-40px_rgba(10,13,20,0.35)]">
              <Image
                src="/images/hospital-3d.png"
                alt="3D illustration of Shantilal Hospital building"
                fill
                preload
                fetchPriority="high"
                sizes="(min-width: 1024px) 40vw, 90vw"
                className="object-contain p-6"
              />
            </div>
            <div className="absolute -bottom-5 -left-4 rounded-2xl border border-line bg-white px-5 py-4 shadow-xl sm:-left-8">
              <p className="eyebrow !text-[0.62rem]">Emergency line</p>
              <p className="mt-1 font-mono text-lg font-bold">
                <PhoneText placement="hero_badge" />
              </p>
            </div>
          </div>
        </div>

        {/* ECG line */}
        <div aria-hidden className="relative mx-auto -mb-px max-w-[1600px] px-0">
          <svg viewBox="0 0 1600 120" preserveAspectRatio="none" className="h-20 w-full sm:h-28">
            <path
              data-ecg
              d="M0 60 H520 L560 60 L585 20 L615 105 L650 8 L685 92 L710 60 H1000 L1030 60 L1050 38 L1075 60 H1600"
              fill="none"
              stroke="#2563EB"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>

        <div className="border-t border-line bg-paper/60">
          <div className="container-page py-10">
            <TrustCounters rating={reviews.rating} />
          </div>
        </div>
      </section>

      <EmergencyStrip />

      {/* SPECIALTIES */}
      <section className="section" aria-labelledby="specialties-heading">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div data-reveal>
              <p className="eyebrow">Core specialties</p>
              <h2 id="specialties-heading" className="display mt-3 max-w-2xl text-4xl sm:text-5xl">
                Specialist care for every <em>stage of life.</em>
              </h2>
            </div>
            <Link href="/departments" data-reveal className="btn btn-dark self-start md:self-auto">
              View all 21 departments <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>

          <div data-batch className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredPages.map((p) => {
              const doctors = getRosterForPage(p.slug).flatMap((r) => r.doctors.map((d) => d.name));
              return (
                <DepartmentCard
                  key={p.slug}
                  href={`/departments/${p.slug}`}
                  title={p.label}
                  blurb={p.headline}
                  icon={p.icon}
                  meta={doctors.length === 1 ? "1 specialist" : `${doctors.length} specialists`}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* PATIENT STORIES */}
      <section className="overflow-hidden bg-obsidian py-20 text-white sm:py-28" aria-labelledby="stories-heading">
        <div className="container-page">
          <div data-reveal className="max-w-2xl">
            <p className="eyebrow eyebrow-light">Real patient stories</p>
            <h2 id="stories-heading" className="display mt-3 text-4xl text-white sm:text-5xl">
              Rated <span className="font-mono text-gold-soft">{reviews.rating.toFixed(1)}★</span> by the families we treat.
            </h2>
            <p className="mt-4 text-white/60">
              Verified Google reviews in English, Hindi and Telugu
              {reviews.source === "google" && reviews.userRatingCount ? ` · ${reviews.userRatingCount} reviews on Google` : ""}.
            </p>
          </div>
        </div>
        <div className="mt-10">
          <ReviewsMarquee reviews={display} />
        </div>
        <div className="container-page mt-10">
          <Link href="/reviews" className="btn btn-ghost-light">
            Read all reviews <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>

      {/* WHY FAMILIES SHIFT */}
      <section className="section" aria-labelledby="why-heading">
        <div className="container-page grid items-center gap-14 lg:grid-cols-[0.8fr_1.2fr]">
          <div data-reveal className="relative mx-auto w-full max-w-md">
            <div className="relative aspect-[3/4] overflow-hidden rounded-[2.5rem]">
              <Image
                src="/images/editorial/mother-daughter.jpg"
                alt="An elderly mother walking with her daughter, supported with care"
                fill
                sizes="(min-width: 1024px) 32vw, 90vw"
                className="object-cover"
              />
            </div>
            <figure className="absolute -bottom-6 -right-3 max-w-[260px] rounded-2xl bg-obsidian p-5 text-white shadow-2xl sm:-right-8">
              <blockquote className="text-sm leading-relaxed text-white/85">
                “We truly appreciate that she avoided unnecessary investigations and focused on timely and appropriate treatment.”
              </blockquote>
              <figcaption className="mt-3 font-mono text-[0.65rem] font-bold uppercase tracking-widest text-gold-soft">
                Google review · Bhoutik Ruparel
              </figcaption>
            </figure>
          </div>

          <div>
            <p data-reveal className="eyebrow">
              Why families shift here mid-emergency
            </p>
            <h2 data-reveal id="why-heading" className="display mt-3 text-4xl sm:text-5xl">
              Honest care. <em>No unnecessary tests.</em>
            </h2>
            <p data-reveal className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
              Many of our patients arrive after a first opinion elsewhere. They stay because the doctor explains the
              problem clearly, recommends only what is needed, and the whole team treats them like family.
            </p>
            <ul data-batch className="mt-10 grid gap-5 sm:grid-cols-2">
              {whyPoints.map((p) => (
                <li key={p.title} className="rounded-3xl border border-line bg-paper p-6">
                  <p.icon className="size-6 text-emerald" aria-hidden />
                  <h3 className="mt-4 font-extrabold tracking-tight">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{p.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* DOCTORS */}
      <section className="section border-y border-line bg-paper/50" aria-labelledby="doctors-heading">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div data-reveal>
              <p className="eyebrow">Meet our doctors</p>
              <h2 id="doctors-heading" className="display mt-3 max-w-2xl text-4xl sm:text-5xl">
                Experienced specialists, <em>one team.</em>
              </h2>
            </div>
            <Link href="/doctors" data-reveal className="btn btn-ghost self-start md:self-auto">
              Full doctors roster <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <div data-batch className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {leadDoctors.map((d) => (
              <DoctorCard
                key={d.name}
                name={d.name}
                qualifications={d.qualifications}
                role={d.role}
                icon={d.icon}
                href={`/departments/${d.pageSlug}#${doctorSlug(d.name)}`}
              />
            ))}
          </div>
        </div>
      </section>

      <InstagramFeed />

      {/* FAQ */}
      <section className="section" aria-labelledby="faq-heading">
        <div className="container-page grid gap-12 lg:grid-cols-[0.7fr_1.3fr]">
          <div data-reveal>
            <p className="eyebrow">Good to know</p>
            <h2 id="faq-heading" className="display mt-3 text-4xl sm:text-5xl">
              Questions, <em>answered.</em>
            </h2>
            <p className="mt-4 text-muted">
              More questions? Call <PhoneText placement="home_faq" className="font-mono font-bold text-ink underline underline-offset-4" />.
            </p>
          </div>
          <div data-reveal>
            <FaqList faqs={homeFaqs} />
          </div>
        </div>
      </section>

      {/* MAP + BOOKING */}
      <section className="bg-alabaster pb-20 sm:pb-28" aria-labelledby="visit-heading">
        <div className="container-page grid gap-8 lg:grid-cols-2">
          <div data-reveal className="flex flex-col">
            <p className="eyebrow">Visit us on Shivam Road</p>
            <h2 id="visit-heading" className="display mt-3 text-4xl">
              Right here in <em>Bagh Amberpet.</em>
            </h2>
            <address className="mt-4 text-muted not-italic">{site.address.full}</address>
            <MapEmbed className="mt-6 flex-1" />
            <div className="mt-5 flex flex-wrap gap-3">
              <CtaLink kind="directions" placement="home_map" />
              <CtaLink kind="call" placement="home_map" />
            </div>
          </div>
          <div id="book" data-reveal className="card p-7 sm:p-9">
            <p className="eyebrow">Book an appointment</p>
            <h2 className="display mt-3 text-3xl">Request a callback</h2>
            <AppointmentForm className="mt-6" />
          </div>
        </div>
      </section>

      <JsonLd data={faqSchema(homeFaqs)} />
    </>
  );
}
