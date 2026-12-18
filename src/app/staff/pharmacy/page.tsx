import Link from "next/link";
import { Suspense } from "react";
import { AlertTriangle, CheckCircle2, Printer, ScanLine } from "lucide-react";
import { AutoRefresh } from "@/components/staff/auto-refresh";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { SubmitButton } from "@/components/staff/submit-button";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff/session";
import { formatTime, todayIST } from "@/lib/staff/time";
import { dispense, findBySlip } from "../_actions/pharmacy";

export const metadata = { title: "Pharmacy" };

type Props = {
  searchParams: Promise<{
    token?: string;
    notfound?: string;
    dispensed?: string;
  }>;
};

const timingLabel = {
  AFTER_FOOD: "after food",
  BEFORE_FOOD: "before food",
  ANY: "",
} as const;

async function Pharmacy({ searchParams }: Props) {
  const staff = await requireStaff(["PHARMACY"]);
  const sp = await searchParams;
  const day = todayIST();
  const token = sp.token ? Number(sp.token) : undefined;

  const [queue, recent] = await Promise.all([
    db.visit.findMany({
      where: { day, status: "COMPLETED", ...(token ? { token } : {}) },
      orderBy: { completedAt: "asc" },
      include: {
        patient: true,
        doctor: { select: { name: true } },
        items: {
          orderBy: { position: "asc" },
          include: { medicine: { select: { stock: true, form: true } } },
        },
      },
    }),
    db.visit.findMany({
      where: { day, status: "DISPENSED" },
      orderBy: { dispensedAt: "desc" },
      take: 15,
      include: {
        patient: { select: { name: true, uhid: true } },
        _count: { select: { items: true } },
      },
    }),
  ]);

  return (
    <StaffShell staff={staff} title="Pharmacy" active="/staff/pharmacy">
      <AutoRefresh seconds={6} />
      <form action={findBySlip} className="mb-5 flex gap-2">
        <div className="relative min-w-0 flex-1">
          <ScanLine className="pointer-events-none absolute left-4 top-3.5 size-5 text-muted" />
          <input
            name="code"
            autoFocus
            autoComplete="off"
            placeholder="Scan slip QR, or type token / UHID"
            className="w-full rounded-xl border border-line bg-white py-3 pl-12 pr-4 text-lg outline-none focus:border-trust"
          />
        </div>
        <SubmitButton className="shrink-0 rounded-xl bg-dept px-5 font-bold text-white">
          Find
        </SubmitButton>
      </form>

      {sp.dispensed ? (
        <p className="mb-4 flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 font-semibold text-emerald-800">
          <CheckCircle2 className="size-5" /> Given to patient. Stock updated.
        </p>
      ) : null}
      {sp.notfound ? (
        <p className="mb-4 rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-700">
          Slip not found.
        </p>
      ) : null}
      {token ? (
        <p className="mb-4 text-sm text-muted">
          Showing token #{token} ·{" "}
          <Link
            href="/staff/pharmacy"
            className="inline-block py-2 font-semibold text-trust underline"
          >
            show all
          </Link>
        </p>
      ) : null}

      <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-muted">
        To give · {queue.length}
      </h2>
      {queue.length === 0 ? (
        <p className="mb-8 rounded-3xl border border-dashed border-line bg-white p-8 text-center text-muted">
          {token
            ? "No pending medicines for this token."
            : "Nothing waiting. New prescriptions appear here automatically."}
        </p>
      ) : (
        <ul className="mb-8 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {queue.map((v) => (
            <li
              key={v.id}
              className="flex min-w-0 flex-col rounded-3xl border border-line bg-white p-4 sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="break-words text-xl font-extrabold">
                    <span className="font-mono">#{v.token}</span>{" "}
                    {v.patient.name}
                  </p>
                  <p className="text-sm text-muted">
                    {v.patient.uhid} · {v.doctor.name} ·{" "}
                    {v.completedAt ? formatTime(v.completedAt) : ""}
                  </p>
                </div>
                <Link
                  href={`/staff/print/rx/${v.id}?back=/staff/pharmacy`}
                  className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-sm font-semibold pointer-coarse:min-h-11"
                >
                  <Printer className="size-4" /> Print
                </Link>
              </div>
              {v.items.length ? (
                <ul className="mt-4 divide-y divide-line">
                  {v.items.map((i) => {
                    const short = i.medicine
                      ? i.medicine.stock < i.quantity
                      : false;
                    return (
                      <li
                        key={i.id}
                        className="flex items-center justify-between gap-3 py-2.5"
                      >
                        <span className="min-w-0 break-words">
                          <span className="font-semibold">{i.name}</span>
                          <span className="block text-sm text-muted">
                            {i.dose} · {i.days}d {timingLabel[i.timing]}
                          </span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="font-mono text-lg font-bold">
                            ×{i.quantity}
                          </span>
                          {!i.medicine ? (
                            <span className="block text-xs font-semibold text-amber-700">
                              outside list
                            </span>
                          ) : short ? (
                            <span className="flex items-center gap-1 text-xs font-semibold text-red-600">
                              <AlertTriangle className="size-3" /> only{" "}
                              {i.medicine.stock}
                            </span>
                          ) : null}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-muted">
                  No medicines prescribed.
                </p>
              )}
              {v.tests.length ? (
                <p className="mt-2 text-sm text-muted">
                  Tests: {v.tests.join(", ")}
                </p>
              ) : null}
              <form action={dispense} className="mt-auto pt-4">
                <input type="hidden" name="visitId" value={v.id} />
                <SubmitButton
                  className="w-full rounded-2xl bg-emerald py-3.5 text-lg font-extrabold text-white"
                  pendingText="Saving…"
                >
                  Given ✓
                </SubmitButton>
              </form>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-muted">
        Given today
      </h2>
      <ul className="space-y-2">
        {recent.map((v) => (
          <li
            key={v.id}
            className="flex items-center gap-3 rounded-2xl border border-line bg-white/60 px-3 py-1 text-sm sm:gap-4"
          >
            <span className="w-8 shrink-0 font-mono font-bold text-muted">
              {v.token}
            </span>
            <Link
              href={`/staff/p/${v.patient.uhid}`}
              className="flex min-h-11 min-w-0 flex-1 items-center truncate font-semibold"
            >
              {v.patient.name}
            </Link>
            <span className="hidden shrink-0 text-muted sm:inline">
              {v._count.items} meds
            </span>
            <span className="shrink-0 text-muted">
              {v.dispensedAt ? formatTime(v.dispensedAt) : ""}
            </span>
          </li>
        ))}
      </ul>
    </StaffShell>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<StaffLoading />}>
      <Pharmacy {...props} />
    </Suspense>
  );
}
