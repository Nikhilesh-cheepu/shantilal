import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrintControls } from "@/components/staff/print-controls";
import { Qr } from "@/components/staff/qr";
import { StaffLoading } from "@/components/staff/shell";
import { Letterhead, ServicesFooter } from "@/components/staff/letterhead";
import { printBrand } from "@/config/print";
import { db } from "@/lib/db";
import { WhatsAppLink } from "@/components/staff/whatsapp-link";
import { slipMessage } from "@/lib/staff/messages";
import { getOrigin, slipUrl } from "@/lib/staff/origin";
import { sharePath } from "@/lib/staff/share";
import { requireStaff } from "@/lib/staff/session";
import { formatDateTime } from "@/lib/staff/time";
import "../../print.css";

export const metadata = { title: "OP Slip" };

type Props = { params: Promise<{ id: string }> };

const sexLabel = { MALE: "Male", FEMALE: "Female", OTHER: "Other" } as const;

async function Slip({ params }: Props) {
  await requireStaff(["RECEPTION", "DOCTOR", "PHARMACY"]);
  const { id } = await params;
  const visit = await db.visit.findUnique({
    where: { id },
    include: { patient: true, doctor: true },
  });
  if (!visit) notFound();
  const origin = await getOrigin();
  const p = visit.patient;

  return (
    <div className="min-h-dvh bg-[#F6F5F1] py-6 print:bg-white print:py-0">
      <PrintControls backHref="/staff/reception" backLabel="Next patient">
        <WhatsAppLink
          className="min-h-12 rounded-xl"
          phone={p.phone}
          label="WhatsApp slip"
          text={slipMessage(p.language, p.name, visit.token, visit.doctor.name, p.uhid, origin + sharePath("v", visit.id))}
        />
      </PrintControls>
      <article className="mx-auto w-full max-w-[148mm] bg-white p-4 text-black shadow-sm sm:rounded-lg sm:p-6 print:rounded-none print:p-0 print:shadow-none">
        <Letterhead
          aside={
            <div className="inline-flex flex-col items-center rounded-xl border-2 px-4 py-1.5" style={{ borderColor: printBrand.red }}>
              <span className="text-[9px] font-bold uppercase tracking-[0.2em]" style={{ color: printBrand.red }}>
                OP Token
              </span>
              <span className="font-mono text-4xl font-bold leading-none">{visit.token}</span>
            </div>
          }
        />

        <p className="mt-3 text-center text-[11px] font-extrabold uppercase tracking-[0.3em]">Out-patient slip</p>

        <section className="mt-2 flex items-stretch justify-between gap-4 rounded-xl bg-[#faf6ee] p-3">
          <dl className="grid min-w-0 grid-cols-[auto_1fr] content-start gap-x-3 gap-y-1 text-[13px]">
            <dt className="text-black/60">Name</dt>
            <dd className="text-base font-bold leading-tight">{p.name}</dd>
            <dt className="text-black/60">Age / Sex</dt>
            <dd className="font-semibold">
              {p.age ?? "–"} / {sexLabel[p.sex]}
            </dd>
            <dt className="text-black/60">Patient ID</dt>
            <dd className="font-mono font-bold">{p.uhid}</dd>
            <dt className="text-black/60">Mobile</dt>
            <dd className="font-mono">{p.phone}</dd>
            <dt className="text-black/60">Doctor</dt>
            <dd className="font-semibold">
              {visit.doctor.name}
              {visit.doctor.department ? <span className="block text-xs font-normal">{visit.doctor.department}</span> : null}
            </dd>
            <dt className="text-black/60">Date</dt>
            <dd>{formatDateTime(visit.checkedInAt)}</dd>
          </dl>
          <div className="shrink-0 rounded-lg bg-white p-1.5 text-center">
            <Qr value={slipUrl(origin, p.uhid)} size={96} />
            <p className="mt-0.5 font-mono text-[9px]">{p.uhid}</p>
          </div>
        </section>

        <section className="mt-3 min-h-[62mm] rounded-xl border border-black/25 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-black/45">Doctor&apos;s notes</p>
        </section>

        <p className="mt-2 text-center text-[10px] leading-snug text-black/70">
          Please keep this slip and show it at the doctor, pharmacy and lab on every visit.
        </p>
        <ServicesFooter />
      </article>
    </div>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<StaffLoading />}>
      <Slip {...props} />
    </Suspense>
  );
}
