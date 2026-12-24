import type { Metadata } from "next";
import { Suspense } from "react";
import {
  BedDouble,
  CalendarCheck,
  ChevronRight,
  FileText,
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
import { PAY_MODES, billState, rupees } from "@/lib/staff/money";
import { displayPhone } from "@/lib/staff/phone";
import { instruction } from "@/lib/staff/rx";
import { sharePath } from "@/lib/staff/share";
import { addDays, formatDate, formatDateTime } from "@/lib/staff/time";
import { patientLogout } from "./actions";
import { PatientLogin } from "./patient-login";

export const metadata: Metadata = {
  title: "My records — visits, medicines & reports",
  description: "Log in with your mobile number to see your visits, prescriptions, test reports and bills at Shantilal Hospital.",
  alternates: { canonical: "/my" },
  robots: { index: false, follow: true },
};

const SEX = { MALE: "Male", FEMALE: "Female", OTHER: "Other" } as const;
const PAY_LABEL = Object.fromEntries(PAY_MODES.map((m) => [m.value, m.label])) as Record<string, string>;
const docSelect = { id: true, name: true, createdAt: true } as const;

async function loadRecords(phone: string) {
  return db.patient.findMany({
    where: { phone, phoneVerifiedAt: { not: null } },
    orderBy: { createdAt: "asc" },
    include: {
      visits: {
        where: { status: { not: "CANCELLED" } },
        orderBy: { checkedInAt: "desc" },
        include: {
          doctor: { select: { name: true, credential: true, department: true } },
          dispensedBy: { select: { name: true } },
          items: { orderBy: { position: "asc" } },
          labOrders: { where: { status: { not: "CANCELLED" } }, orderBy: { orderedAt: "asc" }, select: { id: true, test: true } },
        },
      },
      admissions: {
        orderBy: { admittedAt: "desc" },
        include: { doctor: { select: { name: true } }, bed: { include: { ward: { select: { name: true } } } } },
      },
      labOrders: {
        where: { status: { not: "CANCELLED" } },
        orderBy: { orderedAt: "desc" },
        include: { documents: { select: docSelect } },
      },
      bills: {
        where: { status: "ACTIVE" },
        orderBy: { createdAt: "desc" },
        include: {
          items: { orderBy: { position: "asc" }, select: { id: true, name: true, qty: true, amount: true } },
          payments: { orderBy: { createdAt: "asc" }, select: { id: true, receiptNo: true, amount: true, mode: true, createdAt: true } },
        },
      },
      documents: { orderBy: { createdAt: "desc" }, select: docSelect },
    },
  });
}

type Patient = Awaited<ReturnType<typeof loadRecords>>[number];

function Section({ icon: Icon, color, title, children }: { icon: typeof Pill; color: string; title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="flex items-center gap-2 font-bold">
        <Icon className={`size-5 ${color}`} aria-hidden /> {title}
      </h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Visit({ v }: { v: Patient["visits"][number] }) {
  const when = v.completedAt ?? v.checkedInAt;
  return (
    <li className="rounded-2xl border border-line bg-white p-4 sm:p-5">
      <p className="font-mono text-xs font-bold uppercase tracking-wider text-muted">
        {formatDateTime(v.checkedInAt)} · Token {v.token}
      </p>
      <p className="mt-1 font-bold">
        {v.doctor.name}
        {v.doctor.credential ? <span className="font-normal text-muted">, {v.doctor.credential}</span> : null}
        {v.doctor.department ? <span className="block text-sm font-normal text-muted">{v.doctor.department}</span> : null}
      </p>

      {v.complaints.length || v.diagnosis ? (
        <p className="mt-2 text-sm">
          {v.complaints.length ? <span className="text-muted">Complaints: {v.complaints.join(", ")}</span> : null}
          {v.diagnosis ? <span className="block font-semibold">Diagnosis: {v.diagnosis}</span> : null}
        </p>
      ) : null}

      {v.items.length ? (
        <div className="mt-3 rounded-xl bg-alabaster p-3">
          <ul className="space-y-2">
            {v.items.map((i) => (
              <li key={i.id} className="flex gap-2 text-sm">
                <Pill className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="font-semibold">{i.name}</span>
                  <span className="block text-muted">{instruction("EN", i.dose, i.days, i.timing)}</span>
                  {i.note ? <span className="block italic text-muted">{i.note}</span> : null}
                </span>
                <span className="shrink-0 text-right text-xs text-muted">
                  Qty {i.quantity}
                  {v.dispensedAt ? <span className="block font-semibold text-emerald-700">Given {i.dispensed}</span> : null}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 border-t border-line pt-2 text-xs font-semibold">
            {v.dispensedAt ? (
              <span className="text-emerald-700">
                Pharmacy: medicines given on {formatDateTime(v.dispensedAt)}
                {v.dispensedBy ? ` by ${v.dispensedBy.name}` : ""}
              </span>
            ) : (
              <span className="text-amber-700">Pharmacy: not collected from the hospital pharmacy</span>
            )}
          </p>
        </div>
      ) : v.status === "WAITING" || v.status === "IN_CONSULT" ? (
        <p className="mt-2 text-sm text-amber-700">Consultation in progress.</p>
      ) : null}

      {v.labOrders.length ? (
        <p className="mt-3 flex items-start gap-2 text-sm">
          <FlaskConical className="mt-0.5 size-4 shrink-0 text-sky-600" aria-hidden />
          <span>Tests advised: {v.labOrders.map((o) => o.test).join(", ")}</span>
        </p>
      ) : null}

      {v.followUpDays ? (
        <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-amber-800">
          <CalendarCheck className="size-4" aria-hidden /> Review on {formatDate(addDays(when, v.followUpDays))}
        </p>
      ) : null}

      <a href={sharePath("v", v.id)} className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-teal-700">
        Full prescription <ChevronRight className="size-4" aria-hidden />
      </a>
    </li>
  );
}

function DocLink({ d }: { d: { id: string; name: string; createdAt: Date } }) {
  return (
    <a
      href={`/my/doc/${d.id}`}
      target="_blank"
      rel="noreferrer"
      className="flex min-h-11 items-center gap-2 rounded-xl bg-alabaster px-3 py-2 text-sm font-semibold"
    >
      <FileText className="size-4 shrink-0 text-violet-600" aria-hidden />
      <span className="min-w-0 flex-1 truncate">{d.name}</span>
      <span className="shrink-0 text-xs font-normal text-muted">{formatDate(d.createdAt)}</span>
    </a>
  );
}

function PatientCard({ p }: { p: Patient }) {
  const facts = [p.uhid, p.age ? `${p.age} yrs` : null, SEX[p.sex]].filter(Boolean).join(" · ");
  const billed = p.bills.reduce((s, b) => s + b.total, 0);
  const paid = p.bills.reduce((s, b) => s + b.payments.reduce((t, x) => t + x.amount, 0), 0);
  return (
    <article className="card overflow-hidden">
      <header className="bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 p-5 text-white sm:p-6">
        <h2 className="text-2xl font-extrabold tracking-tight">{p.name}</h2>
        <p className="mt-1 text-sm text-white/85">
          {facts} · Registered {formatDate(p.createdAt)}
        </p>
        <p className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
          <span className="rounded-full bg-white/15 px-3 py-1">{p.visits.length} visits</span>
          {p.admissions.length ? <span className="rounded-full bg-white/15 px-3 py-1">{p.admissions.length} admissions</span> : null}
          {p.labOrders.length ? <span className="rounded-full bg-white/15 px-3 py-1">{p.labOrders.length} tests</span> : null}
          {billed ? <span className="rounded-full bg-white/15 px-3 py-1">Paid {rupees(paid)}</span> : null}
          {billed > paid ? <span className="rounded-full bg-red-500/80 px-3 py-1">Due {rupees(billed - paid)}</span> : null}
        </p>
      </header>

      <div className="space-y-8 p-4 sm:p-6">
        {p.admissions.length ? (
          <Section icon={BedDouble} color="text-sky-600" title="Admissions">
            <ul className="space-y-3">
              {p.admissions.map((a) => (
                <li key={a.id}>
                  <a href={sharePath("a", a.id)} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4">
                    <span>
                      <span className="font-mono text-xs font-bold uppercase tracking-wider text-muted">
                        {a.number} · {formatDate(a.admittedAt)}
                        {a.dischargedAt ? ` → ${formatDate(a.dischargedAt)}` : ""}
                      </span>
                      <span className="mt-1 block font-semibold">{a.finalDiagnosis ?? a.reason}</span>
                      <span className="block text-sm text-muted">
                        {a.doctor.name}
                        {a.bed ? ` · ${a.bed.ward.name}, bed ${a.bed.label}` : ""} ·{" "}
                        {a.status === "ADMITTED" ? "Currently admitted" : "Discharge summary"}
                      </span>
                    </span>
                    <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        ) : null}

        <Section icon={Stethoscope} color="text-teal-700" title="Visits, medicines & pharmacy">
          {p.visits.length ? (
            <ol className="space-y-3">
              {p.visits.map((v) => (
                <Visit key={v.id} v={v} />
              ))}
            </ol>
          ) : (
            <p className="text-sm text-muted">No OPD visits yet.</p>
          )}
        </Section>

        {p.labOrders.length ? (
          <Section icon={FlaskConical} color="text-sky-600" title="Test reports">
            <ul className="space-y-3">
              {p.labOrders.map((o) => (
                <li key={o.id} className="rounded-2xl border border-line bg-white p-4">
                  <p className="flex flex-wrap items-center justify-between gap-2 font-semibold">
                    {o.test}
                    <span
                      className={
                        o.status === "DONE"
                          ? o.abnormal
                            ? "rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-700"
                            : "rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800"
                          : "rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800"
                      }
                    >
                      {o.status === "DONE" ? (o.abnormal ? "See doctor" : "Report ready") : "Pending"}
                    </span>
                  </p>
                  <p className="text-xs text-muted">
                    Advised {formatDate(o.orderedAt)}
                    {o.reportedAt ? ` · Reported ${formatDateTime(o.reportedAt)}` : ""}
                  </p>
                  {o.status === "DONE" && o.result ? <p className="mt-2 whitespace-pre-line text-sm">{o.result}</p> : null}
                  {o.documents.length ? (
                    <div className="mt-2 space-y-2">
                      {o.documents.map((d) => (
                        <DocLink key={d.id} d={d} />
                      ))}
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          </Section>
        ) : null}

        {p.bills.length ? (
          <Section icon={ReceiptIndianRupee} color="text-amber-600" title="Bills & payments">
            <ul className="space-y-3">
              {p.bills.map((b) => {
                const bPaid = b.payments.reduce((s, x) => s + x.amount, 0);
                const state = billState(b.total, bPaid, b.status);
                return (
                  <li key={b.id} className="rounded-2xl border border-line bg-white p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <span>
                        <span className="block font-mono text-sm font-semibold">{b.number}</span>
                        <span className="text-xs text-muted">{formatDateTime(b.createdAt)}</span>
                      </span>
                      <span className="flex items-center gap-2">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${state.cls}`}>{state.label}</span>
                        <span className="font-bold">{rupees(b.total)}</span>
                      </span>
                    </div>
                    <ul className="mt-3 space-y-1 text-sm">
                      {b.items.map((i) => (
                        <li key={i.id} className="flex justify-between gap-3">
                          <span className="min-w-0 truncate text-muted">
                            {i.name}
                            {i.qty > 1 ? ` × ${i.qty}` : ""}
                          </span>
                          <span className="shrink-0">{rupees(i.amount)}</span>
                        </li>
                      ))}
                    </ul>
                    {b.payments.length ? (
                      <ul className="mt-3 space-y-1 border-t border-line pt-2 text-xs">
                        {b.payments.map((x) => (
                          <li key={x.id} className="flex justify-between gap-3">
                            <span className="text-muted">
                              Paid {formatDateTime(x.createdAt)} · {PAY_LABEL[x.mode] ?? x.mode} · {x.receiptNo}
                            </span>
                            <span className="shrink-0 font-semibold text-emerald-700">{rupees(x.amount)}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <a href={sharePath("b", b.id)} className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-teal-700">
                      View invoice <ChevronRight className="size-4" aria-hidden />
                    </a>
                  </li>
                );
              })}
            </ul>
          </Section>
        ) : null}

        {p.documents.length ? (
          <Section icon={FileText} color="text-violet-600" title="Medical records">
            <div className="space-y-2">
              {p.documents.map((d) => (
                <DocLink key={d.id} d={d} />
              ))}
            </div>
          </Section>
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
        Log in with the mobile number you gave at the hospital to see your visits, doctors, medicines, pharmacy, test
        reports, bills and payments. Logging in is optional.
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
