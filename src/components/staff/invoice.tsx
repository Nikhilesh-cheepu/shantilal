import { site } from "@/config/site";
import type { Bill, BillItem, Patient, Payment } from "@/generated/prisma/client";
import { totals } from "@/lib/staff/bill-math";
import { amountInWords, rupees } from "@/lib/staff/money";
import { formatDate, formatDateTime } from "@/lib/staff/time";

const MODE = { CASH: "Cash", UPI: "UPI", CARD: "Card", INSURANCE: "Insurance", OTHER: "Other" } as const;

export type InvoiceBill = Bill & { items: BillItem[]; payments: Payment[]; patient: Patient };

/** GST invoice / bill of supply. Healthcare services are exempt, so a bill with no taxable lines is a bill of supply. */
export function Invoice({ bill, context }: { bill: InvoiceBill; context?: string }) {
  const gstin = process.env.HOSPITAL_GSTIN;
  const t = totals(bill.items, bill.discount);
  const taxableLines = bill.items.some((i) => i.gstRate > 0);
  const exemptLines = bill.items.some((i) => i.gstRate === 0);
  const title = taxableLines ? (exemptLines ? "Tax invoice cum bill of supply" : "Tax invoice") : "Bill of supply";
  const paid = bill.payments.reduce((a, p) => a + p.amount, 0);
  const due = bill.status === "ACTIVE" ? Math.max(0, bill.total - paid) : 0;
  const p = bill.patient;

  return (
    <article className="relative mx-auto w-full max-w-[148mm] overflow-hidden bg-white p-4 text-black shadow-sm sm:rounded-lg sm:p-6 print:rounded-none print:p-0 print:shadow-none">
      {bill.status === "CANCELLED" ? (
        <p className="pointer-events-none absolute inset-0 grid -rotate-12 place-items-center text-6xl font-black text-red-600/20">CANCELLED</p>
      ) : null}
      <header className="flex items-start justify-between gap-3 border-b-2 border-black pb-3">
        <div className="min-w-0">
          <p className="text-xl font-extrabold leading-tight">{site.name}</p>
          <p className="text-[11px] leading-snug">{site.address.full}</p>
          <p className="text-[11px]">
            {site.phone.display}
            {gstin ? ` · GSTIN ${gstin}` : ""}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-xs font-bold uppercase tracking-wider">{title}</p>
          <p className="font-mono text-sm font-bold">{bill.number}</p>
          <p className="text-xs">{formatDateTime(bill.createdAt)}</p>
        </div>
      </header>

      <section className="mt-3 flex flex-wrap justify-between gap-2 border-b border-black/20 pb-3 text-sm">
        <div>
          <p className="font-bold">{p.name}</p>
          <p className="font-mono text-xs">
            {p.uhid} · {p.phone}
          </p>
        </div>
        {context ? <p className="text-right text-xs">{context}</p> : null}
      </section>

      <table className="mt-3 w-full text-left text-xs">
        <thead>
          <tr className="border-b border-black">
            <th className="py-1 pr-1 font-bold">Item</th>
            <th className="hidden py-1 pr-1 font-bold sm:table-cell print:table-cell">HSN/SAC</th>
            <th className="py-1 pr-1 text-right font-bold">Qty</th>
            <th className="py-1 pr-1 text-right font-bold">Rate</th>
            <th className="py-1 pr-1 text-right font-bold">GST</th>
            <th className="py-1 text-right font-bold">Amount</th>
          </tr>
        </thead>
        <tbody>
          {bill.items.map((i) => (
            <tr key={i.id} className="border-b border-black/10 align-top">
              <td className="py-1.5 pr-1">{i.name}</td>
              <td className="hidden py-1.5 pr-1 font-mono sm:table-cell print:table-cell">{i.code ?? "—"}</td>
              <td className="py-1.5 pr-1 text-right font-mono">{i.qty}</td>
              <td className="py-1.5 pr-1 text-right font-mono">{rupees(i.rate)}</td>
              <td className="py-1.5 pr-1 text-right font-mono">{i.gstRate ? `${i.gstRate}%` : "Exempt"}</td>
              <td className="py-1.5 text-right font-mono">{rupees(i.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="ml-auto mt-3 w-full max-w-72 space-y-1 text-xs">
        <Row label="Total of items" value={rupees(bill.gross)} />
        {bill.discount ? <Row label="Discount" value={`− ${rupees(bill.discount)}`} /> : null}
        {[...t.byRate.entries()]
          .filter(([r]) => r > 0)
          .map(([r, v]) => (
            <div key={r} className="space-y-0.5 text-[11px] text-black/70">
              <Row label={`Taxable value @ ${r}%`} value={rupees(v.taxable)} />
              <Row label={`CGST ${r / 2}% + SGST ${r / 2}%`} value={`${rupees(v.cgst)} + ${rupees(v.sgst)}`} />
            </div>
          ))}
        <div className="flex justify-between border-t-2 border-black pt-1 text-sm font-extrabold">
          <dt>Net payable</dt>
          <dd className="font-mono">{rupees(bill.total)}</dd>
        </div>
        <p className="text-[10px] italic">{amountInWords(bill.total)}</p>
      </dl>

      {bill.payments.length ? (
        <section className="mt-3 border-t border-black/20 pt-2 text-xs">
          <p className="font-bold">Payments received</p>
          <ul>
            {bill.payments.map((pay) => (
              <li key={pay.id} className="flex justify-between gap-2 font-mono">
                <span>
                  {pay.receiptNo} · {formatDate(pay.createdAt)} · {MODE[pay.mode]}
                  {pay.reference ? ` (${pay.reference})` : ""}
                </span>
                <span>{rupees(pay.amount)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-1 flex justify-between font-bold">
            <span>{due ? "Balance due" : "Paid in full"}</span>
            <span className="font-mono">{due ? rupees(due) : "✓"}</span>
          </p>
        </section>
      ) : null}

      {bill.note ? <p className="mt-2 text-xs">Note: {bill.note}</p> : null}
      <footer className="mt-5 flex items-end justify-between text-[10px]">
        <p>
          Healthcare services are exempt from GST (Notification 12/2017-CT(R), entry 74).
          <br />
          Computer-generated bill.
        </p>
        <p className="text-right">
          <span className="block h-6" />
          Authorised signatory
        </p>
      </footer>
    </article>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt>{label}</dt>
      <dd className="font-mono">{value}</dd>
    </div>
  );
}
