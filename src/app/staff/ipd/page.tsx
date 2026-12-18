import Link from "next/link";
import { Suspense } from "react";
import { BedDouble, Plus } from "lucide-react";
import { AutoRefresh } from "@/components/staff/auto-refresh";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { db } from "@/lib/db";
import { avatarGradient, initials } from "@/lib/staff/departments";
import { stayDaysLabel } from "@/lib/staff/ipd";
import { rupeesShort } from "@/lib/staff/money";
import { requireStaff } from "@/lib/staff/session";
import { daysAgo, formatDate } from "@/lib/staff/time";
import { cn } from "@/lib/utils";

export const metadata = { title: "Wards" };

async function Wards() {
  const staff = await requireStaff(["NURSE", "DOCTOR", "RECEPTION"]);
  const [wards, admitted, discharged] = await Promise.all([
    db.ward.findMany({ orderBy: { position: "asc" }, include: { beds: { where: { active: true }, orderBy: { label: "asc" } } } }),
    db.admission.findMany({
      where: { status: "ADMITTED" },
      include: { patient: { select: { name: true, age: true, sex: true } }, doctor: { select: { name: true } } },
    }),
    db.admission.findMany({
      where: { status: "DISCHARGED", dischargedAt: { gte: daysAgo(7) } },
      orderBy: { dischargedAt: "desc" },
      include: { patient: { select: { name: true } } },
    }),
  ]);
  const byBed = new Map(admitted.filter((a) => a.bedId).map((a) => [a.bedId!, a]));
  const totalBeds = wards.reduce((n, w) => n + w.beds.length, 0);

  return (
    <StaffShell
      staff={staff}
      title="Wards"
      subtitle={`${admitted.length} admitted · ${totalBeds - byBed.size} of ${totalBeds} beds free`}
      active="/staff/ipd"
      actions={
        <Link href="/staff/ipd/admit" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-dept px-4 py-2.5 text-sm font-bold text-white shadow-sm">
          <Plus className="size-4" /> Admit patient
        </Link>
      }
    >
      <AutoRefresh seconds={20} />
      <div className="space-y-6">
        {wards.map((w) => {
          const used = w.beds.filter((b) => byBed.has(b.id)).length;
          return (
            <section key={w.id}>
              <h2 className="mb-2 flex flex-wrap items-baseline gap-x-2 text-sm font-bold uppercase tracking-widest text-muted">
                <span className="text-ink">{w.name}</span>
                <span>
                  · {w.beds.length - used} free of {w.beds.length} · {rupeesShort(w.dailyRate)}/day
                </span>
              </h2>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {w.beds.map((b) => {
                  const a = byBed.get(b.id);
                  return (
                    <li key={b.id}>
                      {a ? (
                        <Link
                          href={`/staff/ipd/${a.id}`}
                          className="flex h-full min-h-28 flex-col justify-between gap-2 rounded-2xl border border-rose-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                        >
                          <span className="flex items-center justify-between gap-2">
                            <span className="rounded-lg bg-rose-50 px-2 py-0.5 font-mono text-sm font-extrabold text-rose-700">{b.label}</span>
                            <span className="text-xs font-semibold text-muted">{stayDaysLabel(a)}</span>
                          </span>
                          <span className="flex items-center gap-2">
                            <span className={cn("grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br text-[0.65rem] font-extrabold text-white", avatarGradient(a.patient.name))}>
                              {initials(a.patient.name)}
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-bold">{a.patient.name}</span>
                              <span className="block truncate text-xs text-muted">{a.doctor.name}</span>
                            </span>
                          </span>
                        </Link>
                      ) : (
                        <Link
                          href={`/staff/ipd/admit?bed=${b.id}`}
                          className="flex h-full min-h-28 flex-col justify-between rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-3 text-emerald-800 transition hover:bg-emerald-50"
                        >
                          <span className="font-mono text-sm font-extrabold">{b.label}</span>
                          <span className="flex items-center gap-1.5 text-sm font-semibold">
                            <BedDouble className="size-4" /> Free · admit
                          </span>
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      {discharged.length ? (
        <section className="mt-8">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-muted">Discharged this week · {discharged.length}</h2>
          <ul className="grid gap-2 md:grid-cols-2">
            {discharged.map((a) => (
              <li key={a.id}>
                <Link href={`/staff/ipd/${a.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-white/70 p-3 hover:bg-white">
                  <span className="min-w-0 flex-1 truncate font-semibold">{a.patient.name}</span>
                  <span className="shrink-0 font-mono text-xs text-muted">{a.number}</span>
                  <span className="shrink-0 text-xs text-muted">{a.dischargedAt ? formatDate(a.dischargedAt) : ""}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </StaffShell>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<StaffLoading />}>
      <Wards />
    </Suspense>
  );
}
