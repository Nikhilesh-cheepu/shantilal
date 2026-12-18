import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Moon, Sun, Sunset } from "lucide-react";
import { PrintControls } from "@/components/staff/print-controls";
import { Qr } from "@/components/staff/qr";
import { StaffLoading } from "@/components/staff/shell";
import { site } from "@/config/site";
import { db } from "@/lib/db";
import { WhatsAppLink } from "@/components/staff/whatsapp-link";
import { visitMessage } from "@/lib/staff/messages";
import { getOrigin, slipUrl } from "@/lib/staff/origin";
import { sharePath } from "@/lib/staff/share";
import { instruction } from "@/lib/staff/rx";
import { requireStaff } from "@/lib/staff/session";
import { addDays, formatDate, formatDateTime } from "@/lib/staff/time";
import "../../print.css";

export const metadata = { title: "Prescription" };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ back?: string }>;
};

const sexLabel = { MALE: "M", FEMALE: "F", OTHER: "O" } as const;

function DoseIcons({ dose }: { dose: string }) {
  if (dose === "SOS")
    return <span className="font-mono text-xs font-bold">SOS</span>;
  const icons = [Sun, Sunset, Moon];
  return (
    <span className="flex items-center gap-1.5">
      {dose.split("-").map((n, i) => {
        const Icon = icons[i];
        const on = Number(n) > 0;
        return (
          <span
            key={i}
            className={
              on
                ? "flex flex-col items-center"
                : "flex flex-col items-center opacity-25"
            }
          >
            <Icon className="size-4" />
            <span className="font-mono text-xs font-bold">{n}</span>
          </span>
        );
      })}
    </span>
  );
}

async function Rx({ params, searchParams }: Props) {
  await requireStaff(["DOCTOR", "PHARMACY", "RECEPTION"]);
  const { id } = await params;
  const { back } = await searchParams;
  const visit = await db.visit.findUnique({
    where: { id },
    include: {
      patient: true,
      doctor: true,
      items: { orderBy: { position: "asc" } },
    },
  });
  if (!visit) notFound();
  const origin = await getOrigin();
  const p = visit.patient;
  const lang = p.language;
  const backHref = back?.startsWith("/staff") ? back : "/staff/pharmacy";

  return (
    <div className="min-h-dvh bg-[#F6F5F1] py-6 print:bg-white print:py-0">
      <PrintControls backHref={backHref} backLabel="Back" auto={false}>
        <WhatsAppLink
          className="min-h-12 rounded-xl"
          phone={p.phone}
          label="Send on WhatsApp"
          text={visitMessage(lang, p.name, visit.doctor.name, origin + sharePath("v", visit.id))}
        />
      </PrintControls>
      <article className="mx-auto w-full max-w-[148mm] bg-white p-4 text-black shadow-sm sm:rounded-lg sm:p-6 print:rounded-none print:p-0 print:shadow-none">
        <header className="flex items-start justify-between border-b-2 border-black pb-3">
          <div>
            <p className="text-xl font-extrabold leading-tight">{site.name}</p>
            <p className="text-[11px] leading-snug">{site.address.full}</p>
            <p className="text-[11px]">24/7 · {site.phone.display}</p>
          </div>
          <div className="text-right text-sm">
            <p className="font-bold">{visit.doctor.name}</p>
            {visit.doctor.credential ? (
              <p className="text-xs">{visit.doctor.credential}</p>
            ) : null}
            {visit.doctor.department ? (
              <p className="text-xs">{visit.doctor.department}</p>
            ) : null}
          </div>
        </header>

        <section className="mt-3 flex items-center justify-between gap-3 border-b border-black/20 pb-3 text-sm">
          <div>
            <p className="text-base font-bold">
              {p.name} · {p.age ?? "–"}
              {sexLabel[p.sex]}
            </p>
            <p className="font-mono text-xs">
              {p.uhid} · Token {visit.token} ·{" "}
              {formatDateTime(visit.completedAt ?? visit.checkedInAt)}
            </p>
          </div>
          <Qr value={slipUrl(origin, p.uhid)} size={64} />
        </section>

        {visit.complaints.length || visit.diagnosis ? (
          <section className="mt-3 space-y-1 text-sm">
            {visit.complaints.length ? (
              <p>
                <span className="font-bold">Complaints: </span>
                {visit.complaints.join(", ")}
              </p>
            ) : null}
            {visit.diagnosis ? (
              <p>
                <span className="font-bold">Diagnosis: </span>
                {visit.diagnosis}
              </p>
            ) : null}
          </section>
        ) : null}

        <section className="mt-4">
          <p className="font-serif text-3xl italic leading-none">Rx</p>
          <ol className="mt-2 divide-y divide-black/15">
            {visit.items.map((item, i) => (
              <li key={item.id} className="flex items-start gap-3 py-2.5">
                <span className="w-5 pt-0.5 font-mono text-sm font-bold">
                  {i + 1}.
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{item.name}</p>
                  <p className="text-xs">
                    {instruction("EN", item.dose, item.days, item.timing)}
                  </p>
                  {lang !== "EN" ? (
                    <p className="text-sm font-semibold">
                      {instruction(lang, item.dose, item.days, item.timing)}
                    </p>
                  ) : null}
                  {item.note ? (
                    <p className="text-xs italic">{item.note}</p>
                  ) : null}
                </div>
                <DoseIcons dose={item.dose} />
                <span className="w-10 text-right font-mono text-xs">
                  ×{item.quantity}
                </span>
              </li>
            ))}
          </ol>
          {!visit.items.length ? (
            <p className="py-3 text-sm">No medicines prescribed.</p>
          ) : null}
        </section>

        {visit.tests.length ? (
          <section className="mt-3 text-sm">
            <span className="font-bold">Tests: </span>
            {visit.tests.join(", ")}
          </section>
        ) : null}

        {visit.followUpDays ? (
          <section className="mt-3 rounded border-2 border-black px-3 py-2 text-sm font-bold">
            Review after {visit.followUpDays} days ·{" "}
            {formatDate(
              addDays(
                visit.completedAt ?? visit.checkedInAt,
                visit.followUpDays,
              ),
            )}
          </section>
        ) : null}

        <footer className="mt-6 flex items-end justify-between text-[10px]">
          <p>Bring this sheet and your slip on your next visit.</p>
          <p className="text-right">
            <span className="block h-6" />
            {visit.doctor.name}
          </p>
        </footer>
      </article>
    </div>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<StaffLoading />}>
      <Rx {...props} />
    </Suspense>
  );
}
