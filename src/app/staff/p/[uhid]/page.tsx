import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BedDouble, FileText, FlaskConical, Printer, ReceiptIndianRupee, Stethoscope } from "lucide-react";
import { WhatsAppLink } from "@/components/staff/whatsapp-link";
import { visitMessage } from "@/lib/staff/messages";
import { billState, rupees } from "@/lib/staff/money";
import { getOrigin } from "@/lib/staff/origin";
import { sharePath } from "@/lib/staff/share";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { StatusBadge } from "@/components/staff/status-badge";
import { SubmitButton } from "@/components/staff/submit-button";
import { db } from "@/lib/db";
import { openAccess } from "@/lib/staff/departments";
import { ROLE_HOME, requireStaff } from "@/lib/staff/session";
import { formatDate, todayIST } from "@/lib/staff/time";
import { dispense } from "../../_actions/pharmacy";
import { UploadButton } from "@/components/staff/upload-button";

export const metadata = { title: "Patient file" };

type Props = { params: Promise<{ uhid: string }> };

const sexLabel = { MALE: "Male", FEMALE: "Female", OTHER: "Other" } as const;

async function PatientFile({ params }: Props) {
  const staff = await requireStaff();
  const { uhid } = await params;
  const patient = await db.patient.findUnique({
    where: { uhid: decodeURIComponent(uhid).toUpperCase() },
    include: {
      visits: {
        orderBy: { checkedInAt: "desc" },
        take: 30,
        include: {
          doctor: { select: { id: true, name: true } },
          items: { orderBy: { position: "asc" } },
          labOrders: { where: { status: { not: "CANCELLED" } }, orderBy: { orderedAt: "asc" } },
          bills: { where: { status: "ACTIVE" }, select: { id: true } },
        },
      },
      bills: {
        orderBy: { createdAt: "desc" },
        take: 20,
        include: { payments: { select: { amount: true } } },
      },
      admissions: { orderBy: { admittedAt: "desc" }, take: 10, include: { bed: { include: { ward: true } } } },
      documents: {
        orderBy: { createdAt: "desc" },
        select: { id: true, name: true, createdAt: true },
      },
    },
  });
  if (!patient) notFound();
  const origin = await getOrigin();
  const admitted = patient.admissions.find((a) => a.status === "ADMITTED");

  const today = todayIST();
  const open = openAccess();
  const isDoctor = open || staff.role === "DOCTOR" || staff.role === "ADMIN";
  const isPharmacy = open || staff.role === "PHARMACY" || staff.role === "ADMIN";
  const home = ROLE_HOME[staff.role];

  return (
    <StaffShell
      staff={staff}
      title={patient.name}
      active={home}
      actions={
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/staff/billing/new?patient=${patient.uhid}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold"
          >
            <ReceiptIndianRupee className="size-4" /> New bill
          </Link>
          <Link
            href={admitted ? `/staff/ipd/${admitted.id}` : `/staff/ipd/admit?uhid=${patient.uhid}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold"
          >
            <BedDouble className="size-4" /> {admitted ? "In ward" : "Admit"}
          </Link>
        </div>
      }
    >
      <div className="mb-6 grid grid-cols-2 gap-4 rounded-3xl border border-line bg-white p-4 sm:p-5 lg:grid-cols-4">
        <Info label="UHID" value={patient.uhid} mono />
        <Info
          label="Age / Sex"
          value={`${patient.age ?? "–"} / ${sexLabel[patient.sex]}`}
        />
        <Info label="Phone" value={patient.phone} mono />
        <Info label="Since" value={formatDate(patient.createdAt)} />
      </div>

      <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-muted">
        Visits
      </h2>
      <ul className="mb-8 grid gap-3 xl:grid-cols-2">
        {patient.visits.map((v) => {
          const isToday = v.day === today;
          const canConsult =
            isDoctor &&
            isToday &&
            (open || staff.role === "ADMIN" || v.doctor.id === staff.id) &&
            v.status !== "CANCELLED";
          return (
            <li
              key={v.id}
              className={`min-w-0 rounded-2xl border bg-white p-4 ${isToday ? "border-dept xl:col-span-2" : "border-line"}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold">
                  {isToday
                    ? `Today · Token #${v.token}`
                    : formatDate(v.checkedInAt)}{" "}
                  <span className="font-normal text-muted">
                    · {v.doctor.name}
                  </span>
                </p>
                <StatusBadge status={v.status} />
              </div>
              {v.complaints.length ? (
                <p className="mt-2 text-sm">{v.complaints.join(", ")}</p>
              ) : null}
              {v.diagnosis ? (
                <p className="mt-1 text-sm font-semibold">Dx: {v.diagnosis}</p>
              ) : null}
              {v.notes && staff.role !== "RECEPTION" ? (
                <p className="mt-1 whitespace-pre-line text-sm text-muted">
                  {v.notes}
                </p>
              ) : null}
              {v.items.length ? (
                <ul className="mt-2 text-sm text-muted">
                  {v.items.map((i) => (
                    <li key={i.id}>
                      {i.name} · {i.dose} × {i.days}d · qty {i.quantity}
                    </li>
                  ))}
                </ul>
              ) : null}
              {v.labOrders.length ? (
                <ul className="mt-2 space-y-1">
                  {v.labOrders.map((o) => (
                    <li key={o.id} className="rounded-xl bg-alabaster px-3 py-2 text-sm">
                      <span className="flex items-center gap-2 font-semibold">
                        <FlaskConical className="size-3.5 text-sky-600" /> {o.test}
                        <span
                          className={`ml-auto rounded-full px-2 py-0.5 text-[0.7rem] font-bold ${o.status === "DONE" ? (o.abnormal ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-800") : "bg-amber-100 text-amber-800"}`}
                        >
                          {o.status === "DONE" ? (o.abnormal ? "Abnormal" : "Normal") : "Pending"}
                        </span>
                      </span>
                      {o.result && staff.role !== "PHARMACY" ? (
                        <span className="mt-1 block whitespace-pre-line font-mono text-xs text-muted">{o.result}</span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : v.tests.length ? (
                <p className="mt-1 text-sm text-muted">
                  Tests: {v.tests.join(", ")}
                </p>
              ) : null}
              <div className="mt-3 flex flex-wrap gap-2">
                {canConsult ? (
                  <Link
                    href={`/staff/doctor/visit/${v.id}`}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-dept px-4 py-2.5 text-sm font-bold text-white"
                  >
                    <Stethoscope className="size-4" />{" "}
                    {v.status === "WAITING" ? "Start consult" : "Open consult"}
                  </Link>
                ) : null}
                {v.status === "COMPLETED" || v.status === "DISPENSED" ? (
                  <Link
                    href={`/staff/print/rx/${v.id}?back=/staff/p/${patient.uhid}`}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line px-4 py-2.5 text-sm font-semibold"
                  >
                    <Printer className="size-4" /> Prescription
                  </Link>
                ) : null}
                {isPharmacy && v.status === "COMPLETED" ? (
                  <form action={dispense}>
                    <input type="hidden" name="visitId" value={v.id} />
                    <SubmitButton className="min-h-11 rounded-xl bg-emerald px-4 py-2.5 text-sm font-bold text-white">
                      Medicines given ✓
                    </SubmitButton>
                  </form>
                ) : null}
                {v.status === "COMPLETED" || v.status === "DISPENSED" ? (
                  <WhatsAppLink
                    phone={patient.phone}
                    text={visitMessage(patient.language, patient.name, v.doctor.name, origin + sharePath("v", v.id))}
                  />
                ) : null}
                {v.status !== "CANCELLED" && !v.bills.length ? (
                  <Link
                    href={`/staff/billing/new?visit=${v.id}`}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line px-4 py-2.5 text-sm font-semibold"
                  >
                    <ReceiptIndianRupee className="size-4" /> Bill
                  </Link>
                ) : null}
                {staff.role !== "PHARMACY" && isToday ? (
                  <Link
                    href={`/staff/print/slip/${v.id}`}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line px-4 py-2.5 text-sm font-semibold"
                  >
                    <Printer className="size-4" /> Slip
                  </Link>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>

      {patient.admissions.length ? (
        <>
          <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-muted">Admissions</h2>
          <ul className="mb-8 grid grid-cols-1 gap-2 md:grid-cols-2">
            {patient.admissions.map((a) => (
              <li key={a.id}>
                <Link href={`/staff/ipd/${a.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
                  <BedDouble className="size-5 shrink-0 text-rose-600" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{a.reason}</span>
                    <span className="block truncate font-mono text-xs text-muted">
                      {a.number} · {formatDate(a.admittedAt)} · {a.bed ? `${a.bed.ward.name} ${a.bed.label}` : ""}
                    </span>
                  </span>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${a.status === "ADMITTED" ? "bg-rose-100 text-rose-700" : "bg-zinc-100 text-zinc-600"}`}>
                    {a.status === "ADMITTED" ? "Admitted" : "Discharged"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      {patient.bills.length ? (
        <>
          <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-muted">Bills</h2>
          <ul className="mb-8 grid grid-cols-1 gap-2 md:grid-cols-2">
            {patient.bills.map((b) => {
              const st = billState(b.total, b.payments.reduce((x, p) => x + p.amount, 0), b.status);
              return (
                <li key={b.id}>
                  <Link href={`/staff/billing/${b.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
                    <ReceiptIndianRupee className="size-5 shrink-0 text-amber-600" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-mono text-sm font-semibold">{b.number}</span>
                      <span className="block text-xs text-muted">{formatDate(b.createdAt)}</span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block font-bold">{rupees(b.total)}</span>
                      <span className={`inline-block rounded-full px-2 py-0.5 text-[0.7rem] font-bold ${st.cls}`}>{st.label}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      ) : null}

      <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-muted">
        Reports & documents
      </h2>
      {staff.role !== "PHARMACY" ? (
        <UploadButton patientId={patient.id} />
      ) : null}
      {patient.documents.length ? (
        <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-white">
          {patient.documents.map((d) => (
            <li key={d.id}>
              <a
                href={`/staff/api/documents/${d.id}`}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-12 items-center gap-3 px-4 py-3 text-sm"
              >
                <FileText className="size-4 text-muted" />
                <span className="flex-1 truncate font-semibold">{d.name}</span>
                <span className="text-xs text-muted">
                  {formatDate(d.createdAt)}
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-muted">No documents yet.</p>
      )}
    </StaffShell>
  );
}

function Info({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-widest text-muted">
        {label}
      </p>
      <p
        className={`mt-0.5 break-words text-base font-bold sm:text-lg ${mono ? "font-mono" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<StaffLoading />}>
      <PatientFile {...props} />
    </Suspense>
  );
}
