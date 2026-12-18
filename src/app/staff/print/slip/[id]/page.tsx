import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrintControls } from "@/components/staff/print-controls";
import { Qr } from "@/components/staff/qr";
import { StaffLoading } from "@/components/staff/shell";
import { site } from "@/config/site";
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
        <header className="flex items-start justify-between border-b-2 border-black pb-3">
          <div>
            <p className="text-xl font-extrabold leading-tight">{site.name}</p>
            <p className="text-[11px] leading-snug">{site.address.full}</p>
            <p className="text-[11px]">24/7 · {site.phone.display}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-widest">
              Token
            </p>
            <p className="font-mono text-5xl font-bold leading-none">
              {visit.token}
            </p>
          </div>
        </header>

        <section className="mt-4 flex items-start justify-between gap-4">
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
            <dt className="font-semibold">Name</dt>
            <dd className="text-base font-bold">{p.name}</dd>
            <dt className="font-semibold">Age / Sex</dt>
            <dd>
              {p.age ?? "–"} / {sexLabel[p.sex]}
            </dd>
            <dt className="font-semibold">Patient ID</dt>
            <dd className="font-mono font-bold">{p.uhid}</dd>
            <dt className="font-semibold">Mobile</dt>
            <dd className="font-mono">{p.phone}</dd>
            <dt className="font-semibold">Doctor</dt>
            <dd>
              {visit.doctor.name}
              {visit.doctor.department ? (
                <span className="block text-xs">{visit.doctor.department}</span>
              ) : null}
            </dd>
            <dt className="font-semibold">Date</dt>
            <dd>{formatDateTime(visit.checkedInAt)}</dd>
          </dl>
          <div className="text-center">
            <Qr value={slipUrl(origin, p.uhid)} size={112} />
            <p className="mt-1 font-mono text-[10px]">{p.uhid}</p>
          </div>
        </section>

        <section className="mt-5 min-h-[70mm] rounded border border-dashed border-black/40 p-3 text-xs text-black/50">
          Doctor&apos;s notes
        </section>

        <footer className="mt-3 text-center text-[10px] leading-snug">
          Please keep this slip. Show it at the doctor, pharmacy and lab. Bring
          it on every visit.
        </footer>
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
