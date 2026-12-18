import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TriangleAlert } from "lucide-react";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { db } from "@/lib/db";
import { admissionLines, catalogue, visitLines, type BillLine } from "@/lib/staff/billing";
import { requireStaff } from "@/lib/staff/session";
import { formatDate } from "@/lib/staff/time";
import { BillBuilder } from "./bill-builder";

export const metadata = { title: "New bill" };

type Props = { searchParams: Promise<{ visit?: string; admission?: string; patient?: string }> };

async function NewBill({ searchParams }: Props) {
  const staff = await requireStaff(["RECEPTION"]);
  const sp = await searchParams;

  let patientId: string | null = null;
  let visitId: string | null = null;
  let admissionId: string | null = null;
  let lines: BillLine[] = [];
  let context = "";

  if (sp.visit) {
    const v = await db.visit.findUnique({ where: { id: sp.visit }, include: { doctor: { select: { name: true } } } });
    if (!v) notFound();
    patientId = v.patientId;
    visitId = v.id;
    lines = await visitLines(v.id);
    context = `OPD · token ${v.token} · ${formatDate(v.checkedInAt)} · ${v.doctor.name}`;
  } else if (sp.admission) {
    const a = await db.admission.findUnique({ where: { id: sp.admission } });
    if (!a) notFound();
    patientId = a.patientId;
    admissionId = a.id;
    lines = await admissionLines(a.id);
    context = `${a.number} · ${a.status === "ADMITTED" ? "interim bill (still admitted)" : "final bill"}`;
  } else if (sp.patient) {
    const p = await db.patient.findUnique({ where: { uhid: sp.patient.toUpperCase() } });
    if (!p) notFound();
    patientId = p.id;
    context = "Walk-in / other charges";
  } else {
    notFound();
  }

  const [patient, items, existing] = await Promise.all([
    db.patient.findUniqueOrThrow({ where: { id: patientId } }),
    catalogue(Boolean(admissionId)),
    visitId || admissionId
      ? db.bill.findMany({
          where: { status: "ACTIVE", ...(visitId ? { visitId } : { admissionId }) },
          select: { id: true, number: true },
        })
      : Promise.resolve([]),
  ]);

  return (
    <StaffShell staff={staff} title="New bill" subtitle={context} active="/staff/billing">
      {existing.length ? (
        <p className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900 ring-1 ring-amber-200">
          <TriangleAlert className="size-4 shrink-0" /> Already billed:
          {existing.map((b) => (
            <Link key={b.id} href={`/staff/billing/${b.id}`} className="-my-3 inline-flex min-h-11 items-center font-mono underline">
              {b.number}
            </Link>
          ))}
          — only add what&apos;s new.
        </p>
      ) : null}
      <BillBuilder
        patient={{ id: patient.id, name: patient.name, uhid: patient.uhid, phone: patient.phone }}
        visitId={visitId}
        admissionId={admissionId}
        initial={existing.length ? [] : lines}
        catalogue={items}
      />
    </StaffShell>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<StaffLoading />}>
      <NewBill {...props} />
    </Suspense>
  );
}
