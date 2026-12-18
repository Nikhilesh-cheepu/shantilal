import Link from "next/link";
import { Suspense } from "react";
import { BedDouble, CheckCircle2, FlaskConical, ScanLine, TestTube } from "lucide-react";
import { AutoRefresh } from "@/components/staff/auto-refresh";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { SubmitButton } from "@/components/staff/submit-button";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff/session";
import { formatTime, todayIST } from "@/lib/staff/time";
import { cn } from "@/lib/utils";
import { markSample } from "../_actions/lab";

export const metadata = { title: "Lab & scans" };

type Props = { searchParams: Promise<{ kind?: string; done?: string }> };

const FILTERS = [
  { key: "", label: "All" },
  { key: "LAB", label: "Lab tests" },
  { key: "SCAN", label: "Scans & ECG" },
] as const;

async function Lab({ searchParams }: Props) {
  const staff = await requireStaff(["LAB"]);
  const { kind, done } = await searchParams;
  const filter = kind === "LAB" || kind === "SCAN" ? { kind: kind as "LAB" | "SCAN" } : {};
  const since = new Date(`${todayIST()}T00:00:00+05:30`);
  const include = {
    patient: { select: { name: true, uhid: true, age: true, sex: true } },
    visit: { select: { token: true, doctor: { select: { name: true } } } },
    admission: { select: { number: true, doctor: { select: { name: true } }, bed: { select: { label: true } } } },
  } as const;
  const [pending, finished] = await Promise.all([
    db.labOrder.findMany({ where: { status: { in: ["ORDERED", "SAMPLE_TAKEN"] }, ...filter }, orderBy: { orderedAt: "asc" }, include }),
    db.labOrder.findMany({ where: { status: "DONE", reportedAt: { gte: since }, ...filter }, orderBy: { reportedAt: "desc" }, include }),
  ]);

  return (
    <StaffShell staff={staff} title="Lab & scans" subtitle={`${pending.length} waiting · ${finished.length} reported today`} active="/staff/lab">
      <AutoRefresh seconds={10} />
      {done ? (
        <p className="mb-4 flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 font-semibold text-emerald-800 ring-1 ring-emerald-200">
          <CheckCircle2 className="size-5" /> Result sent to the doctor.
        </p>
      ) : null}
      <nav className="no-scrollbar -mx-1 mb-5 flex gap-2 overflow-x-auto px-1">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            href={f.key ? `/staff/lab?kind=${f.key}` : "/staff/lab"}
            className={cn(
              "flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm font-semibold",
              (kind ?? "") === f.key ? "bg-dept text-white" : "border border-line bg-white",
            )}
          >
            {f.label}
          </Link>
        ))}
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-6">
        <section className="min-w-0">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted">
            <span aria-hidden className="size-2 rounded-full bg-amber-500" /> Waiting · {pending.length}
          </h2>
          {pending.length ? (
            <ul className="space-y-2">
              {pending.map((o) => {
                const Icon = o.kind === "SCAN" ? ScanLine : TestTube;
                const from = o.visit ? `OPD #${o.visit.token} · ${o.visit.doctor.name}` : o.admission ? `IP ${o.admission.bed?.label ?? ""} · ${o.admission.doctor.name}` : "";
                return (
                  <li key={o.id} className="rounded-2xl border border-line bg-white p-3 shadow-sm">
                    <div className="flex items-start gap-3">
                      <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl", o.kind === "SCAN" ? "bg-cyan-50 text-cyan-700" : "bg-sky-50 text-sky-700")}>
                        <Icon className="size-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-lg font-bold">{o.test}</span>
                        <span className="block truncate text-sm">
                          {o.patient.name} · {o.patient.age ?? "–"}
                          {o.patient.sex[0]} · <span className="font-mono">{o.patient.uhid}</span>
                        </span>
                        <span className="flex items-center gap-1 truncate text-xs text-muted">
                          {o.admission ? <BedDouble className="size-3.5" /> : null}
                          {from} · {formatTime(o.orderedAt)}
                        </span>
                      </span>
                      {o.status === "SAMPLE_TAKEN" ? (
                        <span className="shrink-0 rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-800">Sample in</span>
                      ) : null}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {o.status === "ORDERED" && o.kind === "LAB" ? (
                        <form action={markSample}>
                          <input type="hidden" name="orderId" value={o.id} />
                          <SubmitButton className="min-h-11 rounded-xl border border-line px-4 text-sm font-semibold">Sample taken</SubmitButton>
                        </form>
                      ) : null}
                      <Link href={`/staff/lab/${o.id}`} className="inline-flex min-h-11 items-center rounded-xl bg-dept px-4 text-sm font-bold text-white">
                        Enter result
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="rounded-3xl border border-dashed border-sky-300 bg-gradient-to-br from-sky-50 to-white p-8 text-center">
              <FlaskConical className="mx-auto size-10 text-sky-500" />
              <p className="mt-2 font-bold">Nothing waiting</p>
              <p className="text-sm text-muted">Tests the doctor ticks appear here automatically.</p>
            </div>
          )}
        </section>

        <section className="min-w-0">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted">
            <span aria-hidden className="size-2 rounded-full bg-emerald-500" /> Reported today · {finished.length}
          </h2>
          <ul className="space-y-2">
            {finished.map((o) => (
              <li key={o.id}>
                <Link href={`/staff/lab/${o.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-white/70 p-3 hover:bg-white">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">
                      {o.test} · {o.patient.name}
                    </span>
                    <span className="block truncate text-xs text-muted">{o.result}</span>
                  </span>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2.5 py-1 text-xs font-bold",
                      o.abnormal ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-800",
                    )}
                  >
                    {o.abnormal ? "Abnormal" : "Normal"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </StaffShell>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<StaffLoading />}>
      <Lab {...props} />
    </Suspense>
  );
}
