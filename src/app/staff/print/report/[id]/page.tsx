import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrintControls } from "@/components/staff/print-controls";
import { ReportBody } from "@/components/staff/report-body";
import { StaffLoading } from "@/components/staff/shell";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff/session";
import { formatDateTime } from "@/lib/staff/time";
import "../../discharge/[id]/a4.css";

export const metadata = { title: "Report" };

type Props = { params: Promise<{ id: string }> };

async function PrintReport({ params }: Props) {
  await requireStaff(["ADMIN"]);
  const { id } = await params;
  const r = await db.adminReport.findUnique({ where: { id } });
  if (!r) notFound();
  return (
    <div className="min-h-dvh bg-[#F6F5F1] py-6 print:bg-white print:py-0">
      <PrintControls backHref="/staff/admin/reports" backLabel="Back" auto={false} />
      <p className="-mt-4 mb-4 text-center text-xs text-muted print:hidden">To download: tap Print, then choose “Save as PDF”.</p>
      <article className="mx-auto max-w-[210mm] bg-white p-[14mm] shadow-sm print:max-w-none print:p-0 print:shadow-none">
        <header className="border-b-2 border-[#b5222b] pb-3">
          <p className="text-xs font-bold uppercase tracking-widest text-[#b5222b]">Shantilal Hospital · Work report</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight">{r.title}</h1>
          <p className="text-sm text-muted">{formatDateTime(r.createdAt)} · {r.summary}</p>
        </header>
        <div className="mt-4">
          <ReportBody body={r.body} />
        </div>
      </article>
    </div>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<StaffLoading />}>
      <PrintReport {...props} />
    </Suspense>
  );
}
