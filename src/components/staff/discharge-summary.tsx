import { site } from "@/config/site";
import type { Admission, Bed, Patient, Staff, Ward } from "@/generated/prisma/client";
import { stayDaysLabel } from "@/lib/staff/ipd";
import { formatDateTime } from "@/lib/staff/time";

const sexLabel = { MALE: "Male", FEMALE: "Female", OTHER: "Other" } as const;

type Props = {
  admission: Admission & { patient: Patient; doctor: Staff; bed: (Bed & { ward: Ward }) | null };
};

export function DischargeSummary({ admission: a }: Props) {
  const p = a.patient;
  const sections: [string, string | null][] = [
    ["Reason for admission", a.reason],
    ["Final diagnosis", a.finalDiagnosis],
    ["Course in hospital", a.course],
    ["Procedures", a.procedures],
    ["Condition at discharge", a.condition],
    ["Medicines to take", a.medicines],
    ["Advice", a.advice],
    ["Follow-up", a.followUp],
  ];
  return (
    <article className="mx-auto w-full max-w-[210mm] bg-white p-5 text-black shadow-sm sm:rounded-lg sm:p-8 print:rounded-none print:p-0 print:shadow-none">
      <header className="flex items-start justify-between gap-4 border-b-2 border-black pb-3">
        <div className="min-w-0">
          <p className="text-xl font-extrabold leading-tight">{site.name}</p>
          <p className="text-[11px] leading-snug">{site.address.full}</p>
          <p className="text-[11px]">24/7 · {site.phone.display}</p>
        </div>
        <p className="shrink-0 text-right text-sm font-extrabold uppercase tracking-wider">
          {a.status === "DISCHARGED" ? "Discharge summary" : "Admission record"}
        </p>
      </header>

      <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 border-b border-black/20 pb-3 text-sm sm:grid-cols-3">
        <Field label="Patient" value={`${p.name} · ${p.age ?? "–"} / ${sexLabel[p.sex]}`} />
        <Field label="UHID / IP no." value={`${p.uhid} · ${a.number}`} />
        <Field label="Consultant" value={`${a.doctor.name}${a.doctor.credential ? `, ${a.doctor.credential}` : ""}`} />
        <Field label="Admitted" value={formatDateTime(a.admittedAt)} />
        <Field label="Discharged" value={a.dischargedAt ? formatDateTime(a.dischargedAt) : "—"} />
        <Field label="Ward / bed" value={a.bed ? `${a.bed.ward.name} · ${a.bed.label} · ${stayDaysLabel(a)}` : stayDaysLabel(a)} />
      </dl>

      <div className="mt-3 space-y-3">
        {sections
          .filter(([, v]) => v && v.trim())
          .map(([label, value]) => (
            <section key={label}>
              <h3 className="text-xs font-extrabold uppercase tracking-wider">{label}</h3>
              <p className="mt-0.5 whitespace-pre-line text-sm leading-relaxed">{value}</p>
            </section>
          ))}
      </div>

      <footer className="mt-8 flex items-end justify-between text-xs">
        <p>In case of fever, bleeding, severe pain or breathlessness, come to Emergency (24/7) or call {site.phone.display}.</p>
        <p className="shrink-0 pl-6 text-right">
          <span className="block h-8" />
          {a.doctor.name}
        </p>
      </footer>
    </article>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10px] font-bold uppercase tracking-wider text-black/60">{label}</dt>
      <dd className="break-words font-semibold">{value}</dd>
    </div>
  );
}
