import type { Metadata } from "next";
import { Suspense } from "react";
import {
  BedDouble,
  CalendarCheck,
  ChevronRight,
  FlaskConical,
  LogOut,
  Pill,
  ReceiptIndianRupee,
  Stethoscope,
} from "lucide-react";
import { PageHero } from "@/components/ui/page-hero";
import { site } from "@/config/site";
import { db } from "@/lib/db";
import { patientPhone } from "@/lib/patient-session";
import { billState, rupees } from "@/lib/staff/money";
import { displayPhone } from "@/lib/staff/phone";
import { instruction } from "@/lib/staff/rx";
import { sharePath } from "@/lib/staff/share";
import { addDays, formatDate } from "@/lib/staff/time";
import { patientLogout } from "./actions";
import { PatientLogin } from "./patient-login";

export const metadata: Metadata = {
  title: "My records — visits, medicines & reports",
  description: "Log in with your mobile number to see your visits, prescriptions, test reports and bills at Shantilal Hospital.",
  alternates: { canonical: "/my" },
  robots: { index: false, follow: true },
};

const SEX = { MALE: "Male", FEMALE: "Female", OTHER: "Other" } as const;

async function loadRecords(phone: string) {
  return db.patient.findMany({
    where: { phone },
    orderBy: { createdAt: "asc" },
    include: {
      visits: {
        where: { status: { not: "CANCELLED" } },
        orderBy: { checkedInAt: "desc" },
        include: {
          doctor: { select: { name: true, credential: true, department: true } },
          items: { orderBy: { position: "asc" } },
          labOrders: { where: { status: { not: "CANCELLED" } }, orderBy: { orderedAt: "asc" } },
        },
      },
      admissions: {
        orderBy: { admittedAt: "desc" },
        include: { doctor: { select: { name: true } } },
      },
      bills: {
        where: { status: "ACTIVE" },
        orderBy: { createdAt: "desc" },
        include: { payments: { select: { amount: true } } },
      },
    },
  });
}

type Patient = Awaited<ReturnType<typeof loadRecords>>[number];

function Visit({ v }: { v: Patient["visits"][number] }) {
  const when = v.completedAt ?? v.checkedInAt;
  return (
    <li className="rounded-2xl border border-line bg-white p-4 sm:p-5">
      <p className="font-mono text-xs font-bold uppercase tracking-wider text-muted">{formatDate(when)}</p>
      <p className="mt-1 font-bold">
        {v.doctor.name}
        {v.doctor.department ? <span className="block text-sm font-normal text-muted">{v.doctor.department}</span> : null}
      </p>

      {v.complaints.length || v.diagnosis ? (
        <p className="mt-2 text-sm">
          {v.complaints.length ? <span className="text-muted">{v.complaints.join(", ")}</span> : null}
          {v.diagnosis ? <span className="block font-semibold">Diagnosis: {v.diagnosis}</span> : null}
        </p>
      ) : null}

      {v.items.length ? (
        <ul className="mt-3 space-y-1.5 rounded-xl bg-alabaster p-3">
          {v.items.map((i) => (
            <li key={i.id} className="flex gap-2 text-sm">
              <Pill className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
              <span>
                <span className="font-semibold">{i.name}</span>
                <span className="block text-muted">{instruction("EN", i.dose, i.days, i.timing)}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : v.status === "WAITING" || v.status === "IN_CONSULT" ? (
        <p className="mt-2 text-sm text-amber-700">Consultation in progress.</p>
      ) : null}

      {v.labOrders.length ? (
        <ul className="mt-3 flex flex-wrap gap-2">
          {v.labOrders.map((o) => (
            <li
              key={o.id}
              className={
                o.status === "DONE"
                  ? o.abnormal
                    ? "inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700"
                    : "inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800"
                  : "inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800"
              }
            >
              <FlaskConical className="size-3.5" aria-hidden />
              {o.test} · {o.status === "DONE" ? (o.abnormal ? "See doctor" : "Report ready") : "Pending"}
            </li>
          ))}
        </ul>
      ) : null}

      {v.followUpDays ? (
        <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-amber-800">
          <CalendarCheck className="size-4" aria-hidden /> Review on {formatDate(addDays(when, v.followUpDays))}
        </p>
      ) : null}

      <a
        href={sharePath("v", v.id)}
        className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-teal-700"
      >
        Full prescription & reports <ChevronRight className="size-4" aria-hidden />
      </a>
    </li>
  );
}

function PatientCard({ p }: { p: Patient }) {
  const facts = [p.uhid, p.age ? `${p.age} yrs` : null, SEX[p.sex]].filter(Boolean).join(" · ");
  return (
    <article className="card overflow-hidden">
      <header className="bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 p-5 text-white sm:p-6">
        <h2 className="text-2xl font-extrabold tracking-tight">{p.name}</h2>
        <p className="mt-1 text-sm text-white/85">{facts}</p>
        <p className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
          <span className="rounded-full bg-white/15 px-3 py-1">{p.visits.length} visits</span>
          {p.admissions.length ? <span className="rounded-full bg-white/15 px-3 py-1">{p.admissions.length} admissions</span> : null}
          {p.bills.length ? <span className="rounded-full bg-white/15 px-3 py-1">{p.bills.length} bills</span> : null}
        </p>
      </header>

      <div className="space-y-8 p-4 sm:p-6">
        {p.admissions.length ? (
          <section>
            <h3 className="flex items-center gap-2 font-bold">
              <BedDouble className="size-5 text-sky-600" aria-hidden /> Admissions
            </h3>
            <ul className="mt-3 space-y-3">
              {p.admissions.map((a) => (
                <li key={a.id}>
                  <a href={sharePath("a", a.id)} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4">
                    <span>
                      <span className="font-mono text-xs font-bold uppercase tracking-wider text-muted">
                        {formatDate(a.admittedAt)}
                        {a.dischargedAt ? ` → ${formatDate(a.dischargedAt)}` : ""}
                      </span>
                      <span className="mt-1 block font-semibold">{a.finalDiagnosis ?? a.reason}</span>
                      <span className="block text-sm text-muted">
                        {a.doctor.name} · {a.status === "ADMITTED" ? "Currently admitted" : "Discharge summary"}
                      </span>
                    </span>
                    <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section>
          <h3 className="flex items-center gap-2 font-bold">
            <Stethoscope className="size-5 text-teal-700" aria-hidden /> Visits & medicines
          </h3>
          {p.visits.length ? (
            <ol className="mt-3 space-y-3">
              {p.visits.map((v) => (
                <Visit key={v.id} v={v} />
              ))}
            </ol>
          ) : (
            <p className="mt-2 text-sm text-muted">No OPD visits yet.</p>
          )}
        </section>

        {p.bills.length ? (
          <section>
            <h3 className="flex items-center gap-2 font-bold">
              <ReceiptIndianRupee className="size-5 text-amber-600" aria-hidden /> Bills
            </h3>
            <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-white">
              {p.bills.map((b) => {
                const state = billState(b.total, b.payments.reduce((s, x) => s + x.amount, 0), b.status);
                return (
                  <li key={b.id}>
                    <a href={sharePath("b", b.id)} className="flex min-h-14 items-center justify-between gap-3 px-4 py-3">
                      <span>
                        <span className="block font-mono text-sm font-semibold">{b.number}</span>
                        <span className="text-xs text-muted">{formatDate(b.createdAt)}</span>
                      </span>
                      <span className="flex items-center gap-2">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${state.cls}`}>{state.label}</span>
                        <span className="font-semibold">{rupees(b.total)}</span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}
      </div>
    </article>
  );
}

async function Records() {
  const phone = await patientPhone();
  if (!phone) return <PatientLogin />;

  const patients = await loadRecords(phone);
  return (
    <div className="mt-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          Logged in as <span className="font-semibold text-ink">{displayPhone(phone)}</span>
        </p>
        <form action={patientLogout}>
          <button className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold">
            <LogOut className="size-4" aria-hidden /> Log out
          </button>
        </form>
      </div>

      {patients.length ? (
        patients.map((p) => <PatientCard key={p.id} p={p} />)
      ) : (
        <div className="card p-6">
          <p className="font-bold">No records on this number yet.</p>
          <p className="mt-1 text-sm text-muted">
            Your records appear here after your first visit. If you registered with a different number, log out and use that
            one, or call {site.phone.display}.
          </p>
        </div>
      )}
    </div>
  );
}

export default function MyRecordsPage() {
  return (
    <>
      <PageHero eyebrow="Patients" title={<>My <em>records.</em></>}>
        Log in with the mobile number you gave at the hospital to see your visits, medicines, test reports and bills.
        Logging in is optional.
      </PageHero>
      <section className="pb-24">
        <div className="container-page max-w-3xl">
          <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-3xl bg-white" />}>
            <Records />
          </Suspense>
        </div>
      </section>
    </>
  );
}
