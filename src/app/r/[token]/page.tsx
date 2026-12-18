import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CalendarCheck, FlaskConical, Moon, Phone, Sun, Sunset } from "lucide-react";
import { DischargeSummary } from "@/components/staff/discharge-summary";
import { Invoice } from "@/components/staff/invoice";
import { site } from "@/config/site";
import { db } from "@/lib/db";
import { rupees } from "@/lib/staff/money";
import { instruction } from "@/lib/staff/rx";
import { readShareToken, sharePath } from "@/lib/staff/share";
import { addDays, formatDate, formatDateTime } from "@/lib/staff/time";

export const metadata: Metadata = {
  title: "Your hospital record",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

type Props = { params: Promise<{ token: string }> };

function Dose({ dose }: { dose: string }) {
  if (dose === "SOS") return <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">SOS</span>;
  const icons = [Sun, Sunset, Moon];
  return (
    <span className="flex gap-2">
      {dose.split("-").map((n, i) => {
        const Icon = icons[i]!;
        return (
          <span key={i} className={Number(n) ? "flex flex-col items-center text-teal-700" : "flex flex-col items-center opacity-20"}>
            <Icon className="size-5" />
            <span className="font-mono text-xs font-bold">{n}</span>
          </span>
        );
      })}
    </span>
  );
}

async function Record({ params }: Props) {
  const { token } = await params;
  const ref = readShareToken(token);
  if (!ref) notFound();

  if (ref.kind === "b") {
    const bill = await db.bill.findUnique({
      where: { id: ref.id },
      include: { items: { orderBy: { position: "asc" } }, payments: { orderBy: { createdAt: "asc" } }, patient: true },
    });
    if (!bill) notFound();
    return (
      <Shell>
        <Invoice bill={bill} />
      </Shell>
    );
  }

  if (ref.kind === "a") {
    const a = await db.admission.findUnique({
      where: { id: ref.id },
      include: { patient: true, doctor: true, bed: { include: { ward: true } } },
    });
    if (!a) notFound();
    return (
      <Shell>
        <DischargeSummary admission={a} />
      </Shell>
    );
  }

  const visit = await db.visit.findUnique({
    where: { id: ref.id },
    include: {
      patient: true,
      doctor: true,
      items: { orderBy: { position: "asc" } },
      labOrders: { where: { status: { not: "CANCELLED" } }, orderBy: { orderedAt: "asc" } },
      bills: { where: { status: "ACTIVE" }, select: { id: true, number: true, total: true } },
    },
  });
  if (!visit) notFound();
  const p = visit.patient;
  const when = visit.completedAt ?? visit.checkedInAt;

  return (
    <Shell>
      <article className="mx-auto w-full max-w-xl space-y-4">
        <section className="rounded-3xl bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-600 p-5 text-white shadow-lg">
          <p className="text-sm text-white/80">{formatDateTime(when)}</p>
          <h1 className="mt-1 text-2xl font-extrabold">{p.name}</h1>
          <p className="text-sm text-white/85">
            {p.uhid} · Token {visit.token}
          </p>
          <p className="mt-3 text-sm">
            <span className="font-bold">{visit.doctor.name}</span>
            {visit.doctor.credential ? ` · ${visit.doctor.credential}` : ""}
            {visit.doctor.department ? <span className="block text-white/80">{visit.doctor.department}</span> : null}
          </p>
        </section>

        {visit.diagnosis || visit.complaints.length ? (
          <section className="rounded-3xl bg-white p-5 shadow-sm">
            {visit.complaints.length ? <p className="text-sm">Complaints: {visit.complaints.join(", ")}</p> : null}
            {visit.diagnosis ? <p className="mt-1 font-semibold">Diagnosis: {visit.diagnosis}</p> : null}
          </section>
        ) : null}

        <section className="rounded-3xl bg-white p-5 shadow-sm">
          <h2 className="font-serif text-3xl italic">Rx</h2>
          {visit.items.length ? (
            <ol className="mt-2 divide-y divide-line">
              {visit.items.map((i, n) => (
                <li key={i.id} className="flex items-start gap-3 py-3">
                  <span className="w-5 font-mono text-sm font-bold text-muted">{n + 1}.</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{i.name}</p>
                    {p.language !== "EN" ? (
                      <p className="text-sm font-semibold text-teal-800">{instruction(p.language, i.dose, i.days, i.timing)}</p>
                    ) : null}
                    <p className="text-sm text-muted">{instruction("EN", i.dose, i.days, i.timing)}</p>
                    {i.note ? <p className="text-sm italic">{i.note}</p> : null}
                  </div>
                  <Dose dose={i.dose} />
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-2 text-sm text-muted">No medicines prescribed.</p>
          )}
        </section>

        {visit.labOrders.length ? (
          <section className="rounded-3xl bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 font-bold">
              <FlaskConical className="size-5 text-sky-600" /> Tests
            </h2>
            <ul className="mt-2 space-y-2">
              {visit.labOrders.map((o) => (
                <li key={o.id} className="rounded-2xl bg-alabaster p-3">
                  <p className="flex items-center justify-between gap-2 font-semibold">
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
                  {o.status === "DONE" && o.result ? <p className="mt-1 whitespace-pre-line text-sm">{o.result}</p> : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {visit.followUpDays ? (
          <section className="flex items-center gap-3 rounded-3xl bg-amber-50 p-5 text-amber-900 ring-1 ring-amber-200">
            <CalendarCheck className="size-6 shrink-0" />
            <p className="font-bold">
              Review on {formatDate(addDays(when, visit.followUpDays))}
              <span className="block text-sm font-normal">Bring your slip or tell reception {p.uhid}.</span>
            </p>
          </section>
        ) : null}

        {visit.bills.length ? (
          <section className="rounded-3xl bg-white p-5 shadow-sm">
            <h2 className="font-bold">Bills</h2>
            <ul className="mt-2 space-y-2">
              {visit.bills.map((b) => (
                <li key={b.id}>
                  <a href={sharePath("b", b.id)} className="flex justify-between rounded-2xl bg-alabaster p-3 font-semibold">
                    <span className="font-mono text-sm">{b.number}</span>
                    <span>{rupees(b.total)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </article>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="px-safe min-h-dvh bg-[#F6F5F1] pb-[calc(2rem+env(safe-area-inset-bottom,0px))] pt-[calc(1rem+env(safe-area-inset-top,0px))]">
      <header className="mx-auto mb-4 flex max-w-xl items-center justify-between gap-3">
        <p className="font-extrabold">{site.name}</p>
        <a href={`tel:${site.phone.tel}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold shadow-sm">
          <Phone className="size-4" /> {site.phone.display}
        </a>
      </header>
      {children}
      <p className="mx-auto mt-6 max-w-xl text-center text-xs text-muted">
        This link is private to you. Please don&apos;t forward it. For emergencies call {site.phone.display}.
      </p>
    </main>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#F6F5F1]" />}>
      <Record {...props} />
    </Suspense>
  );
}
