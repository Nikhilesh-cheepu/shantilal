import type { Metadata } from "next";
import { Activity, Baby, Bone, HeartPulse, Thermometer, Siren, Wind } from "lucide-react";
import { CtaBand } from "@/components/sections/cta-band";
import { CtaLink, PhoneText } from "@/components/ui/cta";
import { JsonLd } from "@/components/ui/json-ld";
import { PageHero } from "@/components/ui/page-hero";
import { site } from "@/config/site";
import { breadcrumbSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "24/7 Emergency, ICU & Trauma Hospital in Bagh Amberpet",
  description:
    "24-hour emergency, ICU and trauma care at Shantilal Hospital, Shivam Road, Bagh Amberpet, Hyderabad — fractures, chest pain, high fever & dengue, pregnancy emergencies. Call now.",
  alternates: { canonical: "/emergency" },
  keywords: ["24 hour hospital Shivam Road Hyderabad", "emergency hospital Amberpet", "dengue fever hospital Hyderabad"],
};

const cases = [
  { icon: Bone, title: "Trauma & fractures", text: "Road accidents, falls, head injuries and broken bones — with in-house X-ray and a 24/7 operation theatre." },
  { icon: HeartPulse, title: "Chest pain", text: "Chest pressure, palpitations or suspected heart attack — assessed immediately by the emergency team, with cardiology support." },
  { icon: Thermometer, title: "High fever & dengue", text: "Persistent high fever, falling platelets, vomiting or severe weakness — monitoring and inpatient care." },
  { icon: Baby, title: "Pregnancy emergencies", text: "Labour pain, bleeding or severe abdominal pain in pregnancy — obstetric team and theatre on standby." },
  { icon: Wind, title: "Breathing difficulty", text: "Sudden breathlessness, asthma attacks or chest infections needing oxygen and urgent treatment." },
  { icon: Activity, title: "Stroke, seizures & collapse", text: "Sudden weakness, slurred speech, fits or unconsciousness — time-critical neurological and critical care." },
];

const steps = [
  "Call the helpline and tell us the patient's condition.",
  "Come straight to the hospital on Shivam Road — no appointment needed.",
  "Our team assesses and stabilises the patient and starts treatment.",
  "Specialists, ICU, OT or diagnostics are brought in as needed — all under one roof.",
];

export default function EmergencyPage() {
  return (
    <>
      <PageHero
        dark
        eyebrow="24/7 · Emergency · ICU · Trauma"
        title={<>When every minute counts, <em className="text-gold-soft">we&apos;re open.</em></>}
      >
        Shantilal Hospital never closes. Emergency, ICU, operation theatre, pharmacy and diagnostics run 24 hours a day at
        Shivam Road, Bagh Amberpet.
        <span className="mt-8 flex flex-col gap-3 sm:flex-row">
          <CtaLink kind="call" placement="emergency_hero" variant="btn btn-light">
            <Siren className="size-4 text-red-600" aria-hidden /> Call {site.phone.display}
          </CtaLink>
          <CtaLink kind="directions" placement="emergency_hero" variant="btn btn-ghost-light" />
        </span>
      </PageHero>

      <section className="section" aria-labelledby="cases-heading">
        <div className="container-page">
          <h2 id="cases-heading" data-reveal className="display text-3xl sm:text-5xl">
            What we treat, <em>any hour.</em>
          </h2>
          <div data-batch className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cases.map((c) => (
              <article key={c.title} className="card p-7">
                <c.icon className="size-7 text-red-600" aria-hidden />
                <h3 className="mt-5 text-xl font-extrabold tracking-tight">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{c.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-midnight py-20 text-white sm:py-28">
        <div className="container-page grid gap-12 lg:grid-cols-2">
          <div data-reveal>
            <p className="eyebrow eyebrow-light">What to do</p>
            <h2 className="display mt-3 text-3xl text-white sm:text-5xl">
              Four steps to <em>get help fast.</em>
            </h2>
            <p className="mt-5 text-white/65">
              In a life-threatening situation, call us or reach the hospital immediately. Don&apos;t wait for a callback.
            </p>
          </div>
          <ol data-batch className="space-y-4">
            {steps.map((s, i) => (
              <li key={s} className="flex gap-5 rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                <span className="font-mono text-3xl font-bold text-gold-soft">{String(i + 1).padStart(2, "0")}</span>
                <span className="pt-1 leading-relaxed text-white/85">{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="container-page">
          <div data-reveal className="card flex flex-col gap-6 p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div>
              <p className="eyebrow">Direct helpline</p>
              <p className="mt-2 font-mono text-3xl font-bold sm:text-4xl">
                <PhoneText placement="emergency_helpline" />
              </p>
              <address className="mt-3 max-w-md text-muted not-italic">{site.address.full}</address>
            </div>
            <div className="flex flex-col gap-3">
              <CtaLink kind="call" placement="emergency_helpline" />
              <CtaLink kind="whatsapp" placement="emergency_helpline" />
            </div>
          </div>
        </div>
      </section>

      <CtaBand title="Save this number." text="Bagh Amberpet's 24-hour hospital — just off Shivam Road." />
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Emergency", path: "/emergency" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "MedicalWebPage",
            name: "24/7 Emergency, ICU & Trauma — Shantilal Hospital",
            about: { "@type": "MedicalSpecialty", name: "Emergency" },
            url: `${site.url}/emergency`,
          },
        ]}
      />
    </>
  );
}
