import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle2, Printer } from "lucide-react";
import { Invoice } from "@/components/staff/invoice";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { SubmitButton } from "@/components/staff/submit-button";
import { WhatsAppLink } from "@/components/staff/whatsapp-link";
import { db } from "@/lib/db";
import { billMessage } from "@/lib/staff/messages";
import { PAY_MODES, rupees } from "@/lib/staff/money";
import { getOrigin } from "@/lib/staff/origin";
import { requireStaff } from "@/lib/staff/session";
import { sharePath } from "@/lib/staff/share";
import { addPayment, cancelBill } from "../../_actions/billing";

export const metadata = { title: "Bill" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ new?: string }> };

async function BillPage({ params, searchParams }: Props) {
  const staff = await requireStaff(["RECEPTION"]);
  const { id } = await params;
  const { new: isNew } = await searchParams;
  const bill = await db.bill.findUnique({
    where: { id },
    include: {
      items: { orderBy: { position: "asc" } },
      payments: { orderBy: { createdAt: "asc" } },
      patient: true,
      visit: { select: { token: true, day: true, doctor: { select: { name: true } } } },
      admission: { select: { number: true } },
    },
  });
  if (!bill) notFound();
  const paid = bill.payments.reduce((a, p) => a + p.amount, 0);
  const due = bill.status === "ACTIVE" ? Math.max(0, bill.total - paid) : 0;
  const origin = await getOrigin();
  const context = bill.visit
    ? `OPD token ${bill.visit.token} · ${bill.visit.doctor.name}`
    : bill.admission
      ? `Inpatient ${bill.admission.number}`
      : undefined;

  return (
    <StaffShell
      staff={staff}
      title={bill.number}
      subtitle={bill.patient.name}
      active="/staff/billing"
      actions={
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/staff/print/bill/${bill.id}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-dept px-4 py-2.5 text-sm font-bold text-white"
          >
            <Printer className="size-4" /> Print
          </Link>
          {bill.status === "ACTIVE" ? (
            <WhatsAppLink
              phone={bill.patient.phone}
              text={billMessage(bill.patient.language, bill.patient.name, bill.number, bill.total, origin + sharePath("b", bill.id))}
            />
          ) : null}
        </div>
      }
    >
      {isNew ? (
        <p className="mb-4 flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 font-semibold text-emerald-800 ring-1 ring-emerald-200">
          <CheckCircle2 className="size-5" /> Bill saved{paid ? ` · ${rupees(paid)} received` : ""}.
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="min-w-0 overflow-x-auto rounded-2xl">
          <Invoice bill={bill} context={context} />
        </div>

        <aside className="space-y-4">
          {due > 0 ? (
            <form action={addPayment} className="rounded-3xl border border-line bg-white p-4 shadow-sm">
              <p className="font-bold">
                Collect balance · <span className="text-red-600">{rupees(due)}</span>
              </p>
              <input type="hidden" name="billId" value={bill.id} />
              <label className="mt-3 flex items-center gap-2 rounded-xl border border-line px-3">
                <span className="text-sm text-muted">₹</span>
                <input
                  name="amount"
                  inputMode="decimal"
                  defaultValue={(due / 100).toString()}
                  className="h-12 min-w-0 flex-1 bg-transparent font-mono text-lg font-bold outline-none"
                />
              </label>
              <select name="mode" defaultValue="CASH" className="mt-2 h-12 w-full rounded-xl border border-line bg-white px-3">
                {PAY_MODES.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
              <input name="reference" placeholder="Reference (optional)" className="mt-2 h-12 w-full rounded-xl border border-line px-3" />
              <SubmitButton className="mt-3 w-full rounded-xl bg-dept py-3 font-bold text-white">Record payment</SubmitButton>
            </form>
          ) : bill.status === "ACTIVE" ? (
            <p className="flex items-center gap-2 rounded-3xl bg-emerald-50 p-4 font-bold text-emerald-800 ring-1 ring-emerald-200">
              <CheckCircle2 className="size-5" /> Paid in full
            </p>
          ) : null}

          <Link
            href={`/staff/p/${bill.patient.uhid}`}
            className="flex min-h-12 items-center justify-center rounded-xl border border-line bg-white font-semibold"
          >
            Open patient file
          </Link>

          {bill.status === "ACTIVE" ? (
            <form action={cancelBill}>
              <input type="hidden" name="billId" value={bill.id} />
              <SubmitButton className="w-full rounded-xl border border-red-200 bg-white py-3 text-sm font-semibold text-red-600 hover:bg-red-50">
                Cancel this bill
              </SubmitButton>
              <p className="mt-1 text-center text-xs text-muted">The number stays on record as cancelled.</p>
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
      <BillPage {...props} />
    </Suspense>
  );
}
