import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle2, FileText, Printer, ReceiptIndianRupee } from "lucide-react";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { SubmitButton } from "@/components/staff/submit-button";
import { UploadButton } from "@/components/staff/upload-button";
import { WhatsAppLink } from "@/components/staff/whatsapp-link";
import { db } from "@/lib/db";
import { avatarGradient, initials } from "@/lib/staff/departments";
import { VITAL_FIELDS, stayDaysLabel, type Vitals } from "@/lib/staff/ipd";
import { dischargeMessage } from "@/lib/staff/messages";
import { rupees } from "@/lib/staff/money";
import { getOrigin } from "@/lib/staff/origin";
import { requireStaff } from "@/lib/staff/session";
import { sharePath } from "@/lib/staff/share";
import { formatDateTime } from "@/lib/staff/time";
import { cn } from "@/lib/utils";
import { addWardNote, transferBed } from "../../_actions/ipd";
import { orderForAdmission } from "../../_actions/lab";
import { DischargeForm } from "./discharge-form";

export const metadata = { title: "Admission" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ discharged?: string }> };

const card = "rounded-3xl border border-line bg-white p-4 shadow-sm sm:p-5";
const h2 = "mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted";

async function AdmissionPage({ params, searchParams }: Props) {
  const staff = await requireStaff(["NURSE", "DOCTOR", "RECEPTION"]);
  const { id } = await params;
  const { discharged } = await searchParams;
  const a = await db.admission.findUnique({
    where: { id },
    include: {
      patient: true,
      doctor: true,
      bed: { include: { ward: true } },
      notes: { orderBy: { createdAt: "desc" }, include: { staff: { select: { name: true } } } },
      labOrders: { orderBy: { orderedAt: "desc" } },
      documents: { orderBy: { createdAt: "desc" }, select: { id: true, name: true, createdAt: true } },
      bills: { where: { status: "ACTIVE" }, select: { id: true, number: true, total: true } },
    },
  });
  if (!a) notFound();
  const p = a.patient;
  const open = a.status === "ADMITTED";
  const [services, wards, occupied] = await Promise.all([
    db.service.findMany({ where: { active: true, kind: { in: ["LAB", "SCAN"] } }, orderBy: { name: "asc" }, select: { name: true } }),
    open ? db.ward.findMany({ orderBy: { position: "asc" }, include: { beds: { where: { active: true }, orderBy: { label: "asc" } } } }) : Promise.resolve([]),
    open ? db.admission.findMany({ where: { status: "ADMITTED", bedId: { not: null } }, select: { bedId: true } }) : Promise.resolve([]),
  ]);
  const taken = new Set(occupied.map((o) => o.bedId));
  const freeBeds = wards.flatMap((w) => w.beds.filter((b) => !taken.has(b.id)).map((b) => ({ id: b.id, label: `${w.name} · ${b.label}` })));
  const origin = await getOrigin();

  return (
    <StaffShell
      staff={staff}
      title={p.name}
      subtitle={`${a.number} · ${open ? "admitted" : "discharged"} · ${stayDaysLabel(a)}`}
      active="/staff/ipd"
      actions={
        <div className="flex flex-wrap gap-2">
          <Link href={`/staff/print/discharge/${a.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold">
            <Printer className="size-4" /> {open ? "Print record" : "Print summary"}
          </Link>
          <Link href={`/staff/billing/new?admission=${a.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-dept px-4 text-sm font-bold text-white">
            <ReceiptIndianRupee className="size-4" /> {open ? "Interim bill" : "Final bill"}
          </Link>
          {!open ? (
            <WhatsAppLink phone={a.attendantPhone || p.phone} text={dischargeMessage(p.language, p.name, origin + sharePath("a", a.id))} />
          ) : null}
        </div>
      }
    >
      {discharged ? (
        <p className="mb-4 flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 font-semibold text-emerald-800 ring-1 ring-emerald-200">
          <CheckCircle2 className="size-5" /> Discharged. The bed is free. Print or WhatsApp the summary, then make the final bill.
        </p>
      ) : null}

      <div className="mb-5 flex flex-wrap items-center gap-4 rounded-3xl border border-dept/25 bg-gradient-to-br from-dept/10 via-white to-white p-4">
        <span className={cn("grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-sm font-extrabold text-white shadow-md", avatarGradient(p.name))}>
          {initials(p.name)}
        </span>
        <dl className="grid min-w-0 flex-1 grid-cols-2 gap-x-6 gap-y-1 text-sm sm:grid-cols-4">
          <Info label="Bed" value={a.bed ? `${a.bed.ward.name} · ${a.bed.label}` : "—"} />
          <Info label="Consultant" value={a.doctor.name} />
          <Info label="Admitted" value={formatDateTime(a.admittedAt)} />
          <Info label="Attendant" value={a.attendant ? `${a.attendant}${a.attendantPhone ? ` · ${a.attendantPhone}` : ""}` : "—"} />
        </dl>
        <Link href={`/staff/p/${p.uhid}`} className="-my-3 inline-flex min-h-11 items-center font-mono text-sm font-semibold text-dept">
          {p.uhid} →
        </Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <div className="min-w-0 space-y-5">
          <section className={card}>
            <h2 className={h2}>Vitals & notes</h2>
            {open ? (
              <form action={addWardNote} className="space-y-2">
                <input type="hidden" name="admissionId" value={a.id} />
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {VITAL_FIELDS.map((f) => (
                    <label key={f.key} className="min-w-0">
                      <span className="block text-xs font-semibold text-muted">
                        {f.label} <span className="font-normal">{f.unit}</span>
                      </span>
                      <input
                        name={f.key}
                        inputMode={f.key === "bp" ? "text" : "decimal"}
                        placeholder={f.placeholder}
                        className="h-11 w-full rounded-xl border border-line px-2 font-mono text-base outline-none focus:border-dept"
                      />
                    </label>
                  ))}
                </div>
                <textarea
                  name="text"
                  rows={2}
                  placeholder="Note (round, medicines given, complaints…)"
                  className="w-full rounded-xl border border-line px-3 py-2.5 text-base outline-none focus:border-dept"
                />
                <SubmitButton className="min-h-11 w-full rounded-xl bg-dept text-sm font-bold text-white sm:w-auto sm:px-6">Add entry</SubmitButton>
              </form>
            ) : null}
            <ol className="mt-4 space-y-3 border-l-2 border-dept/20 pl-4">
              {a.notes.map((n) => {
                const v = (n.vitals ?? {}) as Vitals;
                return (
                  <li key={n.id} className="relative">
                    <span aria-hidden className="absolute -left-[1.3rem] top-1.5 size-2.5 rounded-full bg-dept" />
                    <p className="text-xs text-muted">
                      {formatDateTime(n.createdAt)} · {n.staff?.name ?? "—"}
                    </p>
                    {Object.keys(v).length ? (
                      <p className="mt-1 flex flex-wrap gap-1.5">
                        {VITAL_FIELDS.filter((f) => v[f.key]).map((f) => (
                          <span key={f.key} className="rounded-full bg-alabaster px-2 py-0.5 font-mono text-xs">
                            {f.label} {v[f.key]}
                          </span>
                        ))}
                      </p>
                    ) : null}
                    {n.text ? <p className="mt-1 whitespace-pre-line text-sm">{n.text}</p> : null}
                  </li>
                );
              })}
              {!a.notes.length ? <li className="text-sm text-muted">No entries yet.</li> : null}
            </ol>
          </section>

          <section className={card}>
            <h2 className={h2}>Tests</h2>
            {open ? (
              <form action={orderForAdmission} className="flex gap-2">
                <input type="hidden" name="admissionId" value={a.id} />
                <input
                  name="test"
                  list="ipd-tests"
                  required
                  placeholder="Order a test or scan"
                  className="h-11 min-w-0 flex-1 rounded-xl border border-line px-3 text-base outline-none focus:border-dept"
                />
                <datalist id="ipd-tests">
                  {services.map((s) => (
                    <option key={s.name} value={s.name} />
                  ))}
                </datalist>
                <SubmitButton className="min-h-11 shrink-0 rounded-xl bg-dept px-4 text-sm font-bold text-white">Order</SubmitButton>
              </form>
            ) : null}
            <ul className="mt-3 space-y-2">
              {a.labOrders.map((o) => (
                <li key={o.id} className={cn("rounded-2xl border p-3 text-sm", o.abnormal ? "border-red-200" : "border-line")}>
                  <p className="flex items-center justify-between gap-2 font-bold">
                    {o.test}
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-xs font-bold",
                        o.status === "DONE"
                          ? o.abnormal
                            ? "bg-red-100 text-red-700"
                            : "bg-emerald-100 text-emerald-800"
                          : o.status === "CANCELLED"
                            ? "bg-zinc-100 text-zinc-500"
                            : "bg-amber-100 text-amber-800",
                      )}
                    >
                      {o.status === "DONE" ? (o.abnormal ? "Abnormal" : "Normal") : o.status === "CANCELLED" ? "Cancelled" : "Pending"}
                    </span>
                  </p>
                  {o.result ? <p className="mt-1 whitespace-pre-line font-mono text-xs">{o.result}</p> : null}
                </li>
              ))}
              {!a.labOrders.length ? <li className="text-sm text-muted">No tests ordered.</li> : null}
            </ul>
          </section>
        </div>

        <div className="min-w-0 space-y-5">
          <section className={card}>
            <h2 className={h2}>{open ? "Discharge summary" : "Discharge summary (editable)"}</h2>
            <DischargeForm
              admissionId={a.id}
              open={open}
              values={{
                finalDiagnosis: a.finalDiagnosis ?? "",
                course: a.course ?? "",
                procedures: a.procedures ?? "",
                condition: a.condition ?? "",
                medicines: a.medicines ?? "",
                advice: a.advice ?? "",
                followUp: a.followUp ?? "",
              }}
            />
          </section>

          {open && freeBeds.length ? (
            <section className={card}>
              <h2 className={h2}>Move bed</h2>
              <form action={transferBed} className="flex gap-2">
                <input type="hidden" name="admissionId" value={a.id} />
                <select name="bedId" required defaultValue="" className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-white px-3 text-base">
                  <option value="" disabled>
                    Choose free bed
                  </option>
                  {freeBeds.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.label}
                    </option>
                  ))}
                </select>
                <SubmitButton className="min-h-11 shrink-0 rounded-xl border border-line px-4 text-sm font-semibold">Move</SubmitButton>
              </form>
            </section>
          ) : null}

          <section className={card}>
            <h2 className={h2}>Documents & bills</h2>
            <UploadButton patientId={p.id} admissionId={a.id} label="Attach consent, report or photo" />
            <ul className="mt-3 divide-y divide-line">
              {a.documents.map((d) => (
                <li key={d.id}>
                  <a href={`/staff/api/documents/${d.id}`} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2 text-sm font-semibold">
                    <FileText className="size-4 text-muted" /> <span className="truncate">{d.name}</span>
                  </a>
                </li>
              ))}
              {a.bills.map((b) => (
                <li key={b.id}>
                  <Link href={`/staff/billing/${b.id}`} className="flex min-h-11 items-center gap-2 text-sm font-semibold">
                    <ReceiptIndianRupee className="size-4 text-muted" />
                    <span className="font-mono">{b.number}</span>
                    <span className="ml-auto">{rupees(b.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </StaffShell>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold text-muted">{label}</dt>
      <dd className="truncate font-bold">{value}</dd>
    </div>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<StaffLoading />}>
      <AdmissionPage {...props} />
    </Suspense>
  );
}
