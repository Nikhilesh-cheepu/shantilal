import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DischargeSummary } from "@/components/staff/discharge-summary";
import { PrintControls } from "@/components/staff/print-controls";
import { StaffLoading } from "@/components/staff/shell";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff/session";
import "./a4.css";

export const metadata = { title: "Discharge summary" };

type Props = { params: Promise<{ id: string }> };

async function PrintDischarge({ params }: Props) {
  await requireStaff(["NURSE", "DOCTOR", "RECEPTION"]);
  const { id } = await params;
  const a = await db.admission.findUnique({ where: { id }, include: { patient: true, doctor: true, bed: { include: { ward: true } } } });
  if (!a) notFound();
  return (
    <div className="min-h-dvh bg-[#F6F5F1] py-6 print:bg-white print:py-0">
      <PrintControls backHref={`/staff/ipd/${a.id}`} backLabel="Back" auto={false} />
      <DischargeSummary admission={a} />
    </div>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<StaffLoading />}>
      <PrintDischarge {...props} />
    </Suspense>
  );
}
