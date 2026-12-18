import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FileText } from "lucide-react";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { SubmitButton } from "@/components/staff/submit-button";
import { UploadButton } from "@/components/staff/upload-button";
import { WhatsAppLink } from "@/components/staff/whatsapp-link";
import { db } from "@/lib/db";
import { resultMessage } from "@/lib/staff/messages";
import { getOrigin } from "@/lib/staff/origin";
import { requireStaff } from "@/lib/staff/session";
import { sharePath } from "@/lib/staff/share";
import { formatDateTime } from "@/lib/staff/time";
import { cancelOrder } from "../../_actions/lab";
import { ResultForm } from "./result-form";

export const metadata = { title: "Lab result" };

type Props = { params: Promise<{ id: string }> };

async function LabOrderPage({ params }: Props) {
  const staff = await requireStaff(["LAB"]);
  const { id } = await params;
  const o = await db.labOrder.findUnique({
    where: { id },
    include: {
      patient: true,
      visit: { select: { id: true, token: true, diagnosis: true, complaints: true, doctor: { select: { name: true } } } },
      admission: { select: { number: true, reason: true, doctor: { select: { name: true } } } },
      documents: { select: { id: true, name: true }, orderBy: { createdAt: "asc" } },
    },
  });
  if (!o) notFound();
  const p = o.patient;
  const origin = await getOrigin();

  return (
    <StaffShell staff={staff} title={o.test} subtitle={`${p.name} · ${p.uhid}`} active="/staff/lab">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="min-w-0 space-y-4">
          <div className="rounded-2xl border border-line bg-white p-4 text-sm">
            <p>
              <span className="font-bold">{p.name}</span> · {p.age ?? "–"} / {p.sex.toLowerCase()} · {p.phone}
            </p>
            <p className="text-muted">
              Ordered {formatDateTime(o.orderedAt)} by {o.visit?.doctor.name ?? o.admission?.doctor.name}
              {o.visit ? ` · OPD token ${o.visit.token}` : o.admission ? ` · ${o.admission.number}` : ""}
            </p>
            {o.visit?.diagnosis || o.admission?.reason ? (
              <p className="mt-1">Clinical note: {o.visit?.diagnosis ?? o.admission?.reason}</p>
            ) : o.visit?.complaints.length ? (
              <p className="mt-1">Complaints: {o.visit.complaints.join(", ")}</p>
            ) : null}
          </div>

          {o.status === "CANCELLED" ? (
            <p className="rounded-2xl bg-zinc-100 p-4 font-semibold text-zinc-600">This order was cancelled.</p>
          ) : (
            <ResultForm orderId={o.id} test={o.test} result={o.result ?? ""} abnormal={o.abnormal} done={o.status === "DONE"} />
          )}
        </div>

        <aside className="space-y-3">
          <UploadButton patientId={p.id} labOrderId={o.id} label="Attach report PDF / photo" />
          {o.documents.length ? (
            <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
              {o.documents.map((d) => (
                <li key={d.id}>
                  <a href={`/staff/api/documents/${d.id}`} target="_blank" rel="noreferrer" className="flex min-h-12 items-center gap-2 px-4 text-sm font-semibold">
                    <FileText className="size-4 text-muted" />
                    <span className="truncate">{d.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          {o.status === "DONE" && o.visit ? (
            <WhatsAppLink
              className="w-full"
              phone={p.phone}
              label="Send report on WhatsApp"
              text={resultMessage(p.language, p.name, o.test, origin + sharePath("v", o.visit.id))}
            />
          ) : null}
          {o.status === "ORDERED" || o.status === "SAMPLE_TAKEN" ? (
            <form action={cancelOrder}>
              <input type="hidden" name="orderId" value={o.id} />
              <SubmitButton className="w-full rounded-xl border border-red-200 bg-white py-3 text-sm font-semibold text-red-600 hover:bg-red-50">
                Cancel this test
              </SubmitButton>
            </form>
          ) : null}
        </aside>
      </div>
    </StaffShell>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<StaffLoading />}>
      <LabOrderPage {...props} />
    </Suspense>
  );
}
