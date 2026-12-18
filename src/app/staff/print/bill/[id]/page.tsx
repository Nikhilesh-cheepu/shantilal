import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Invoice } from "@/components/staff/invoice";
import { PrintControls } from "@/components/staff/print-controls";
import { StaffLoading } from "@/components/staff/shell";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff/session";
import "../../print.css";

export const metadata = { title: "Print bill" };

type Props = { params: Promise<{ id: string }> };

async function PrintBill({ params }: Props) {
  await requireStaff(["RECEPTION"]);
  const { id } = await params;
  const bill = await db.bill.findUnique({
    where: { id },
    include: {
      items: { orderBy: { position: "asc" } },
      payments: { orderBy: { createdAt: "asc" } },
      patient: true,
      visit: { select: { token: true, doctor: { select: { name: true } } } },
      admission: { select: { number: true } },
    },
  });
  if (!bill) notFound();
  const context = bill.visit
    ? `OPD token ${bill.visit.token} · ${bill.visit.doctor.name}`
    : bill.admission
      ? `Inpatient ${bill.admission.number}`
      : undefined;
  return (
    <div className="min-h-dvh bg-[#F6F5F1] py-6 print:bg-white print:py-0">
      <PrintControls backHref={`/staff/billing/${bill.id}`} backLabel="Back to bill" />
      <Invoice bill={bill} context={context} />
    </div>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<StaffLoading />}>
      <PrintBill {...props} />
    </Suspense>
  );
}
