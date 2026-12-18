import { notFound } from "next/navigation";
import { FlaskConical } from "lucide-react";
import { Suspense } from "react";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { db } from "@/lib/db";
import { openAccess } from "@/lib/staff/departments";
import { requireStaff } from "@/lib/staff/session";
import { formatDate } from "@/lib/staff/time";
import { ConsultForm } from "./consult-form";

export const metadata = { title: "Consultation" };

type Props = { params: Promise<{ id: string }> };

async function Consult({ params }: Props) {
  const staff = await requireStaff(["DOCTOR"]);
  const { id } = await params;
  const visit = await db.visit.findUnique({
    where: { id },
    include: { patient: true, items: { orderBy: { position: "asc" } } },
  });
  if (!visit || (!openAccess() && staff.role !== "ADMIN" && visit.doctorId !== staff.id))
    notFound();

  const [history, documents, medicines, packs, results] = await Promise.all([
    db.visit.findMany({
      where: {
        patientId: visit.patientId,
        id: { not: visit.id },
        status: { in: ["COMPLETED", "DISPENSED"] },
      },
      orderBy: { checkedInAt: "desc" },
      take: 6,
      include: {
        doctor: { select: { name: true } },
        items: { orderBy: { position: "asc" } },
      },
    }),
    db.document.findMany({
      where: { patientId: visit.patientId },
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, mime: true, createdAt: true },
    }),
    db.medicine.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, form: true, stock: true },
    }),
    db.rxPack.findMany({
      where: { OR: [{ doctorId: null }, { doctorId: visit.doctorId }] },
      orderBy: { name: "asc" },
    }),
    db.labOrder.findMany({
      where: { patientId: visit.patientId, status: "DONE" },
      orderBy: { reportedAt: "desc" },
      take: 8,
    }),
  ]);

  return (
    <StaffShell
      staff={staff}
      title={`#${visit.token} · ${visit.patient.name}`}
      active="/staff/doctor"
    >
      {results.length ? (
        <details className="mb-5 rounded-2xl border border-sky-200 bg-sky-50/60 p-4" open={results.some((r) => !r.seenAt)}>
          <summary className="flex min-h-8 cursor-pointer items-center gap-2 text-sm font-bold uppercase tracking-widest text-sky-800">
            <FlaskConical className="size-4" /> Lab results · {results.length}
          </summary>
          <ul className="mt-3 grid gap-2 md:grid-cols-2">
            {results.map((r) => (
              <li key={r.id} className={`rounded-xl border bg-white p-3 text-sm ${r.abnormal ? "border-red-200" : "border-line"}`}>
                <p className="flex items-center justify-between gap-2 font-bold">
                  {r.test}
                  <span className="text-xs font-normal text-muted">{r.reportedAt ? formatDate(r.reportedAt) : ""}</span>
                </p>
                {r.abnormal ? <p className="text-xs font-bold text-red-700">Abnormal</p> : null}
                <p className="mt-1 whitespace-pre-line font-mono text-xs">{r.result}</p>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
      <ConsultForm
        visit={{
          id: visit.id,
          status: visit.status,
          complaints: visit.complaints,
          notes: visit.notes ?? "",
          diagnosis: visit.diagnosis ?? "",
          tests: visit.tests,
          followUpDays: visit.followUpDays ?? 0,
          items: visit.items.map((i) => ({
            medicineId: i.medicineId,
            name: i.name,
            dose: i.dose,
            days: i.days,
            timing: i.timing,
            quantity: i.quantity,
          })),
        }}
        patient={{
          id: visit.patient.id,
          uhid: visit.patient.uhid,
          name: visit.patient.name,
          age: visit.patient.age,
          sex: visit.patient.sex,
          phone: visit.patient.phone,
        }}
        history={history.map((h) => ({
          id: h.id,
          date: formatDate(h.checkedInAt),
          doctor: h.doctor.name,
          complaints: h.complaints,
          diagnosis: h.diagnosis,
          notes: h.notes,
          tests: h.tests,
          items: h.items.map((i) => ({
            medicineId: i.medicineId,
            name: i.name,
            dose: i.dose,
            days: i.days,
            timing: i.timing,
            quantity: i.quantity,
          })),
        }))}
        documents={documents.map((d) => ({
          id: d.id,
          name: d.name,
          mime: d.mime,
          date: formatDate(d.createdAt),
        }))}
        medicines={medicines}
        packs={packs.map((p) => ({
          id: p.id,
          name: p.name,
          own: p.doctorId !== null,
          items: p.items as PackItem[],
        }))}
      />
    </StaffShell>
  );
}

type PackItem = {
  medicineId: string | null;
  name: string;
  dose: string;
  days: number;
  timing: "AFTER_FOOD" | "BEFORE_FOOD" | "ANY";
};

export default function Page(props: Props) {
  return (
    <Suspense fallback={<StaffLoading />}>
      <Consult {...props} />
    </Suspense>
  );
}
