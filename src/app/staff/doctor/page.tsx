import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2, ChevronRight, FlaskConical, Hourglass, Pill, Stethoscope, Users } from "lucide-react";
import { AutoRefresh } from "@/components/staff/auto-refresh";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { StatusBadge } from "@/components/staff/status-badge";
import { db } from "@/lib/db";
import { DEPT, avatarGradient, initials } from "@/lib/staff/departments";
import { requireStaff } from "@/lib/staff/session";
import { formatTime, todayIST } from "@/lib/staff/time";
import { cn } from "@/lib/utils";
import { SubmitButton } from "@/components/staff/submit-button";
import { markSeen } from "../_actions/lab";

export const metadata = { title: "My patients" };

type Props = { searchParams: Promise<{ done?: string }> };

const sexShort = { MALE: "M", FEMALE: "F", OTHER: "O" } as const;

function greeting() {
  const h = Number(
    new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date()),
  );
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

async function Queue({ searchParams }: Props) {
  const staff = await requireStaff(["DOCTOR"]);
  const { done } = await searchParams;
  const day = todayIST();
  const all = staff.role !== "DOCTOR";
  const visits = await db.visit.findMany({
    where: {
      day,
      ...(all ? {} : { doctorId: staff.id }),
      status: { not: "CANCELLED" },
    },
    orderBy: { token: "asc" },
    include: {
      patient: true,
      doctor: { select: { name: true } },
      _count: { select: { items: true } },
    },
  });
  const mine = all ? {} : { OR: [{ visit: { doctorId: staff.id } }, { admission: { doctorId: staff.id } }] };
  const reports = await db.labOrder.findMany({
    where: { status: "DONE", seenAt: null, ...mine },
    orderBy: [{ abnormal: "desc" }, { reportedAt: "desc" }],
    take: 20,
    include: { patient: { select: { name: true, uhid: true } } },
  });
  const waiting = visits.filter((v) => v.status === "WAITING" || v.status === "IN_CONSULT");
  const finished = visits.filter((v) => v.status === "COMPLETED" || v.status === "DISPENSED");
  const next = waiting.find((v) => v.status === "IN_CONSULT") ?? waiting[0];
  const rest = waiting.filter((v) => v.id !== next?.id);
  const meds = finished.reduce((a, v) => a + v._count.items, 0);

  const stats = [
    { label: "Waiting", value: waiting.length, Icon: Hourglass, tone: "from-amber-400 to-orange-500" },
    { label: "Seen", value: finished.length, Icon: CheckCircle2, tone: "from-emerald-400 to-teal-600" },
    { label: "Medicines", value: meds, Icon: Pill, tone: "from-violet-400 to-purple-600" },
    { label: "Total", value: visits.length, Icon: Users, tone: "from-sky-400 to-blue-600" },
  ];

  return (
    <StaffShell
      staff={staff}
      subtitle={`${greeting()}, ${staff.name.split(" ").slice(0, 2).join(" ")}`}
      title={all ? "All doctors' patients" : "Your patients today"}
      active="/staff/doctor"
    >
      <AutoRefresh seconds={6} />
      {done ? (
        <p className="mb-4 flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 font-semibold text-emerald-800 ring-1 ring-emerald-200">
          <CheckCircle2 className="size-5" /> Sent to pharmacy.
        </p>
      ) : null}

      {reports.length ? (
        <section className="mb-5 rounded-3xl border border-sky-200 bg-gradient-to-br from-sky-50 to-white p-4">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-sky-800">
            <FlaskConical className="size-4" /> Reports back · {reports.length}
          </h2>
          <ul className="grid gap-2 lg:grid-cols-2">
            {reports.map((r) => (
              <li
                key={r.id}
                className={cn(
                  "flex items-start gap-3 rounded-2xl border bg-white p-3",
                  r.abnormal ? "border-red-200" : "border-line",
                )}
              >
                <Link href={`/staff/p/${r.patient.uhid}`} className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 font-bold">
                    {r.test}
                    {r.abnormal ? (
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-[0.7rem] font-bold text-red-700">Abnormal</span>
                    ) : null}
                  </span>
                  <span className="block truncate text-sm">{r.patient.name}</span>
                  <span className="line-clamp-2 whitespace-pre-line font-mono text-xs text-muted">{r.result}</span>
                </Link>
                <form action={markSeen}>
                  <input type="hidden" name="orderId" value={r.id} />
                  <SubmitButton className="min-h-11 shrink-0 rounded-xl border border-line px-3 text-sm font-semibold">Seen ✓</SubmitButton>
                </form>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <ul className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4 short:mb-3">
        {stats.map(({ label, value, Icon, tone }) => (
          <li key={label} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3 shadow-sm">
            <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white", tone)}>
              <Icon className="size-5" />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block text-2xl font-extrabold tabular-nums">{value}</span>
              <span className="block truncate text-xs font-semibold text-muted">{label}</span>
            </span>
          </li>
        ))}
      </ul>

      {next ? (
        <Link
          href={`/staff/doctor/visit/${next.id}`}
          className={cn(
            "group relative mb-6 flex items-center gap-4 overflow-hidden rounded-3xl bg-gradient-to-br p-5 text-white shadow-xl transition hover:-translate-y-0.5 active:scale-[0.99] sm:p-6 short:mb-4 short:p-4",
            DEPT.DOCTOR.gradient,
          )}
          style={{ boxShadow: `0 20px 40px -20px ${DEPT.DOCTOR.color}` }}
        >
          <span aria-hidden className="absolute -right-12 -top-12 size-44 rounded-full bg-white/15" />
          <span aria-hidden className="absolute -bottom-20 right-24 size-40 rounded-full bg-black/10" />
          <span className="relative grid size-16 shrink-0 place-items-center rounded-2xl bg-white/20 ring-1 ring-white/30 sm:size-20 short:size-12">
            <span className="text-[0.6rem] font-bold uppercase tracking-widest text-white/75">Token</span>
            <span className="-mt-2 font-mono text-2xl font-extrabold sm:text-3xl short:text-xl">{next.token}</span>
          </span>
          <div className="relative min-w-0 flex-1">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-[0.7rem] font-bold uppercase tracking-widest">
              <Stethoscope className="size-3.5" />
              {next.status === "IN_CONSULT" ? "Continue" : "Next patient"}
            </p>
            <p className="mt-1.5 break-words text-2xl font-extrabold sm:text-3xl short:text-xl">{next.patient.name}</p>
            <p className="text-sm text-white/80">
              {next.patient.age ?? "–"}
              {sexShort[next.patient.sex]} · {next.patient.uhid} · since {formatTime(next.checkedInAt)}
            </p>
          </div>
          <span className="relative grid size-12 shrink-0 place-items-center rounded-full bg-white text-teal-700 shadow-lg transition group-hover:translate-x-1">
            <ChevronRight className="size-6" />
          </span>
        </Link>
      ) : (
        <div className="mb-6 rounded-3xl border border-dashed border-teal-300 bg-gradient-to-br from-teal-50 to-white p-8 text-center">
          <CheckCircle2 className="mx-auto size-10 text-teal-500" />
          <p className="mt-2 font-bold">All caught up</p>
          <p className="text-sm text-muted">New patients appear here automatically.</p>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-6">
        <section className="min-w-0">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted">
            <span aria-hidden className="size-2 rounded-full bg-amber-500" /> Up next · {rest.length}
          </h2>
          {rest.length ? (
            <ul className="space-y-2">
              {rest.map((v) => (
                <li key={v.id}>
                  <Link
                    href={`/staff/doctor/visit/${v.id}`}
                    className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3 shadow-sm transition hover:border-dept/40 hover:shadow-md active:bg-alabaster sm:gap-4"
                  >
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-dept/10 font-mono text-lg font-extrabold text-dept">
                      {v.token}
                    </span>
                    <span
                      className={cn(
                        "hidden size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br text-xs font-extrabold text-white sm:grid",
                        avatarGradient(v.patient.name),
                      )}
                    >
                      {initials(v.patient.name)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-lg font-bold">{v.patient.name}</span>
                      <span className="block truncate text-sm text-muted">
                        {v.patient.age ?? "–"}
                        {sexShort[v.patient.sex]} · since {formatTime(v.checkedInAt)}
                        {all ? ` · ${v.doctor.name}` : ""}
                      </span>
                    </span>
                    <StatusBadge status={v.status} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-2xl bg-white/60 p-4 text-sm text-muted">Nobody else in the queue.</p>
          )}
        </section>
        <section className="min-w-0">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted">
            <span aria-hidden className="size-2 rounded-full bg-emerald-500" /> Seen today · {finished.length}
          </h2>
          {finished.length ? (
            <ul className="space-y-2">
              {finished.map((v) => (
                <li key={v.id}>
                  <Link
                    href={`/staff/doctor/visit/${v.id}`}
                    className="flex items-center gap-3 rounded-2xl border border-line bg-white/70 p-3 hover:bg-white sm:gap-4"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-emerald-50 font-mono font-bold text-emerald-700">
                      {v.token}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-semibold">{v.patient.name}</span>
                    <span className="hidden shrink-0 rounded-full bg-violet-50 px-2 py-0.5 text-xs font-semibold text-violet-700 sm:inline">
                      {v._count.items} meds
                    </span>
                    <StatusBadge status={v.status} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-2xl bg-white/60 p-4 text-sm text-muted">No one seen yet today.</p>
          )}
        </section>
      </div>
    </StaffShell>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<StaffLoading />}>
      <Queue {...props} />
    </Suspense>
  );
}
