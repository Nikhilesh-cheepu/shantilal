import Link from "next/link";
import { Suspense } from "react";
import { Printer, Search, UserPlus } from "lucide-react";
import { AutoRefresh } from "@/components/staff/auto-refresh";
import { DoctorSelect } from "@/components/staff/doctor-select";
import { LiveSearchInput } from "@/components/staff/live-search";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { StatusBadge } from "@/components/staff/status-badge";
import { SubmitButton } from "@/components/staff/submit-button";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff/session";
import { formatDate, formatTime, todayIST } from "@/lib/staff/time";
import { cancelVisit, checkInExisting } from "../_actions/reception";
import { NewPatientForm } from "./new-patient-form";

export const metadata = { title: "Reception" };

type Props = { searchParams: Promise<{ q?: string; new?: string }> };

const sexShort = { MALE: "M", FEMALE: "F", OTHER: "O" } as const;
const input =
  "w-full rounded-xl border border-line bg-white px-4 py-3 outline-none focus:border-trust focus:ring-4 focus:ring-trust/10";

async function Reception({ searchParams }: Props) {
  const staff = await requireStaff(["RECEPTION"]);
  const { q = "", new: showNew } = await searchParams;
  const term = q.trim();
  const day = todayIST();

  const [doctorRows, waitingCounts, today] = await Promise.all([
    db.staff.findMany({
      where: { role: "DOCTOR", active: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, department: true },
    }),
    db.visit.groupBy({
      by: ["doctorId"],
      where: { day, status: { in: ["WAITING", "IN_CONSULT"] } },
      _count: true,
    }),
    db.visit.findMany({
      where: { day },
      orderBy: { token: "desc" },
      include: { patient: true, doctor: { select: { name: true } } },
    }),
  ]);
  const doctors = doctorRows.map((d) => ({
    ...d,
    waiting: waitingCounts.find((w) => w.doctorId === d.id)?._count ?? 0,
  }));

  const digits = term.replace(/\D/g, "");
  const results = term
    ? await db.patient.findMany({
        where: {
          OR: [
            ...(digits.length >= 3
              ? [{ phone: { contains: digits.slice(-10) } }]
              : []),
            { uhid: { contains: term.toUpperCase() } },
            { name: { contains: term, mode: "insensitive" as const } },
          ],
        },
        take: 12,
        orderBy: { createdAt: "desc" },
        include: { visits: { orderBy: { checkedInAt: "desc" }, take: 1 } },
      })
    : [];

  const looksLikePhone = digits.length >= 10;
  const showForm =
    showNew === "1" || (results.length === 0 && (looksLikePhone || (!digits && term.length >= 3)));

  return (
    <StaffShell staff={staff} title="Reception" active="/staff/reception">
      <AutoRefresh seconds={8} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] xl:gap-8">
        <section className="min-w-0 space-y-5">
          <form className="flex gap-2" role="search">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Search patient</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
              <LiveSearchInput
                defaultValue={term}
                autoFocus
                className={`${input} pl-12 pr-10 text-lg`}
                placeholder="Type mobile number, name or SH-ID"
              />
            </label>
            <button className="shrink-0 rounded-xl bg-dept px-5 font-bold text-white">
              Find
            </button>
          </form>

          {term && results.length ? (
            <ul className="space-y-3">
              {results.map((p) => (
                <li
                  key={p.id}
                  className="rounded-2xl border border-line bg-white p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="break-words text-lg font-bold">
                        {p.name}{" "}
                        <span className="font-normal text-muted">
                          · {p.age ?? "–"}
                          {sexShort[p.sex]}
                        </span>
                      </p>
                      <p className="break-words font-mono text-sm text-muted">
                        {p.uhid} · {p.phone}
                        {p.visits[0]
                          ? ` · last visit ${formatDate(p.visits[0].checkedInAt)}`
                          : ""}
                      </p>
                    </div>
                    <Link
                      href={`/staff/p/${p.uhid}`}
                      className="-mr-2 -mt-2 inline-flex min-h-11 shrink-0 items-center px-3 text-sm font-semibold text-trust underline-offset-4 hover:underline"
                    >
                      File
                    </Link>
                  </div>
                  <form
                    action={checkInExisting}
                    className="mt-3 flex flex-col gap-2 sm:flex-row"
                  >
                    <input type="hidden" name="patientId" value={p.id} />
                    <DoctorSelect
                      doctors={doctors}
                      className={`${input} min-w-0 sm:flex-1`}
                    />
                    <SubmitButton
                      className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-trust px-5 py-3 font-bold text-white"
                      pendingText="…"
                    >
                      <Printer className="size-4" /> Check in & print
                    </SubmitButton>
                  </form>
                </li>
              ))}
            </ul>
          ) : null}

          {showForm ? (
            <div className="rounded-3xl border border-line bg-white p-5">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold">
                <UserPlus className="size-5 text-trust" /> New patient
              </h2>
              <NewPatientForm
                doctors={doctors}
                defaultPhone={looksLikePhone ? digits.slice(-10) : undefined}
                defaultName={
                  !looksLikePhone && !/^SH-/i.test(term) ? term : undefined
                }
              />
            </div>
          ) : (
            <Link
              href="/staff/reception?new=1"
              className="flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line py-5 font-bold text-muted hover:border-trust hover:text-trust"
            >
              <UserPlus className="size-5" /> New patient
            </Link>
          )}
        </section>

        <section className="min-w-0 lg:sticky lg:top-20 lg:self-start short:static">
          <h2 className="mb-3 flex items-baseline justify-between">
            <span className="text-lg font-extrabold">Today</span>
            <span className="font-mono text-sm text-muted">
              {today.filter((v) => v.status !== "CANCELLED").length} patients
            </span>
          </h2>
          {today.length ? (
            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
              {today.map((v) => (
                <li
                  key={v.id}
                  className="flex items-center gap-2 py-2 pl-4 pr-2 sm:gap-3"
                >
                  <span className="w-9 shrink-0 font-mono text-xl font-bold">
                    {v.token}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{v.patient.name}</p>
                    <p className="truncate text-xs text-muted">
                      {v.doctor.name} · {formatTime(v.checkedInAt)}
                    </p>
                  </div>
                  <StatusBadge status={v.status} />
                  <Link
                    href={`/staff/print/slip/${v.id}`}
                    className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-alabaster hover:text-ink"
                    aria-label="Reprint slip"
                  >
                    <Printer className="size-4" />
                  </Link>
                  {v.status === "WAITING" ? (
                    <form action={cancelVisit}>
                      <input type="hidden" name="visitId" value={v.id} />
                      <button className="min-h-11 rounded-lg px-2 text-xs font-semibold text-red-600 hover:bg-red-50">
                        Cancel
                      </button>
                    </form>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-2xl border border-dashed border-line p-8 text-center text-muted">
              No check-ins yet today.
            </p>
          )}
        </section>
      </div>
    </StaffShell>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<StaffLoading />}>
      <Reception {...props} />
    </Suspense>
  );
}
