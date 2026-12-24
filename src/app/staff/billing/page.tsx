import Link from "next/link";
import { Suspense } from "react";
import { BedDouble, Banknote, CreditCard, FilePlus2, ReceiptIndianRupee, Search, Smartphone, Wallet } from "lucide-react";
import { AutoRefresh } from "@/components/staff/auto-refresh";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { LiveSearchInput } from "@/components/staff/live-search";
import { StatusBadge } from "@/components/staff/status-badge";
import { db } from "@/lib/db";
import { billState, rupees, rupeesShort } from "@/lib/staff/money";
import { requireStaff } from "@/lib/staff/session";
import { daysAgo, formatTime, todayIST } from "@/lib/staff/time";
import { cn } from "@/lib/utils";

export const metadata = { title: "Billing" };

type Props = { searchParams: Promise<{ q?: string }> };

async function Billing({ searchParams }: Props) {
  const staff = await requireStaff(["RECEPTION"]);
  const { q } = await searchParams;
  const day = todayIST();
  const since = new Date(`${day}T00:00:00+05:30`);
  const term = q?.trim();

  const [payments, bills, toBill, admissions, found] = await Promise.all([
    db.payment.findMany({ where: { createdAt: { gte: since }, bill: { status: "ACTIVE" } }, select: { amount: true, mode: true } }),
    db.bill.findMany({
      where: { createdAt: { gte: since } },
      orderBy: { createdAt: "desc" },
      include: { patient: { select: { name: true, uhid: true } }, payments: { select: { amount: true } } },
    }),
    db.visit.findMany({
      where: { day, status: { not: "CANCELLED" }, bills: { none: { status: "ACTIVE" } } },
      orderBy: { token: "asc" },
      include: { patient: { select: { name: true } }, doctor: { select: { name: true } } },
    }),
    db.admission.findMany({
      where: { bills: { none: { status: "ACTIVE" } }, OR: [{ status: "ADMITTED" }, { dischargedAt: { gte: daysAgo(7) } }] },
      orderBy: { admittedAt: "desc" },
      include: { patient: { select: { name: true } }, bed: { include: { ward: true } } },
    }),
    term && term.length >= 2
      ? db.patient.findMany({
          where: {
            OR: [
              { name: { contains: term, mode: "insensitive" } },
              { phone: { contains: term.replace(/\D/g, "") || term } },
              { uhid: { contains: term.toUpperCase() } },
            ],
          },
          take: 12,
          orderBy: { createdAt: "desc" },
        })
      : Promise.resolve(null),
  ]);

  const sum = (mode?: string) => payments.filter((p) => !mode || p.mode === mode).reduce((a, p) => a + p.amount, 0);
  const due = bills
    .filter((b) => b.status === "ACTIVE")
    .reduce((a, b) => a + Math.max(0, b.total - b.payments.reduce((x, p) => x + p.amount, 0)), 0);
  const stats = [
    { label: "Collected today", value: rupeesShort(sum()), Icon: Wallet, tone: "from-amber-400 to-orange-500" },
    { label: "Cash", value: rupeesShort(sum("CASH")), Icon: Banknote, tone: "from-emerald-400 to-teal-600" },
    { label: "UPI", value: rupeesShort(sum("UPI")), Icon: Smartphone, tone: "from-violet-400 to-purple-600" },
    { label: "Card / other", value: rupeesShort(sum() - sum("CASH") - sum("UPI")), Icon: CreditCard, tone: "from-sky-400 to-blue-600" },
  ];

  return (
    <StaffShell
      staff={staff}
      title="Billing"
      subtitle={`${bills.length} bills today${due ? ` · ${rupeesShort(due)} due` : ""}`}
      active="/staff/billing"
    >
      <AutoRefresh seconds={15} />
      <ul className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ label, value, Icon, tone }) => (
          <li key={label} className="flex min-w-0 items-center gap-3 rounded-2xl border border-line bg-white p-3 shadow-sm">
            <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white", tone)}>
              <Icon className="size-5" />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-xl font-extrabold tabular-nums">{value}</span>
              <span className="block truncate text-xs font-semibold text-muted">{label}</span>
            </span>
          </li>
        ))}
      </ul>

      <form className="mb-6 flex gap-2" action="/staff/billing">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Find patient</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
          <LiveSearchInput
            defaultValue={term}
            placeholder="New bill for… name, phone or UHID"
            className="w-full rounded-2xl border border-line bg-white py-3.5 pl-12 pr-10 text-base outline-none focus:border-dept focus:ring-4 focus:ring-dept/15"
          />
        </label>
        <button className="shrink-0 rounded-2xl bg-dept px-5 font-bold text-white">Find</button>
      </form>

      {found ? (
        <section className="mb-8">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-muted">Patients · {found.length}</h2>
          {found.length ? (
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {found.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/staff/billing/new?patient=${p.uhid}`}
                    className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3 hover:border-dept/40"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{p.name}</span>
                      <span className="block font-mono text-xs text-muted">
                        {p.uhid} · {p.phone}
                      </span>
                    </span>
                    <FilePlus2 className="size-5 shrink-0 text-dept" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-2xl bg-white/60 p-4 text-sm text-muted">No patient matches “{term}”. Register them at Reception first.</p>
          )}
        </section>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-6">
        <section className="min-w-0">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted">
            <span aria-hidden className="size-2 rounded-full bg-amber-500" /> Ready to bill · {toBill.length + admissions.length}
          </h2>
          <ul className="space-y-2">
            {admissions.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/staff/billing/new?admission=${a.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3 shadow-sm hover:border-dept/40"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-600">
                    <BedDouble className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{a.patient.name}</span>
                    <span className="block truncate text-sm text-muted">
                      {a.number} · {a.bed ? `${a.bed.ward.name} ${a.bed.label}` : "No bed"} · {a.status === "ADMITTED" ? "admitted" : "discharged"}
                    </span>
                  </span>
                  <span className="shrink-0 rounded-xl bg-dept px-3 py-2 text-sm font-bold text-white">{a.status === "ADMITTED" ? "Interim bill" : "Final bill"}</span>
                </Link>
              </li>
            ))}
            {toBill.map((v) => (
              <li key={v.id}>
                <Link
                  href={`/staff/billing/new?visit=${v.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3 shadow-sm hover:border-dept/40"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-dept/10 font-mono text-lg font-extrabold text-dept">
                    {v.token}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{v.patient.name}</span>
                    <span className="block truncate text-sm text-muted">{v.doctor.name}</span>
                  </span>
                  <StatusBadge status={v.status} />
                  <span className="hidden shrink-0 rounded-xl bg-dept px-3 py-2 text-sm font-bold text-white sm:inline">Bill</span>
                </Link>
              </li>
            ))}
          </ul>
          {!toBill.length && !admissions.length ? (
            <p className="rounded-2xl bg-white/60 p-4 text-sm text-muted">Everyone today has a bill.</p>
          ) : null}
        </section>

        <section className="min-w-0">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted">
            <span aria-hidden className="size-2 rounded-full bg-emerald-500" /> Today&apos;s bills · {bills.length}
          </h2>
          {bills.length ? (
            <ul className="space-y-2">
              {bills.map((b) => {
                const paid = b.payments.reduce((a, p) => a + p.amount, 0);
                const st = billState(b.total, paid, b.status);
                return (
                  <li key={b.id}>
                    <Link
                      href={`/staff/billing/${b.id}`}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl border border-line bg-white p-3 hover:border-dept/40",
                        b.status === "CANCELLED" && "opacity-60",
                      )}
                    >
                      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700">
                        <ReceiptIndianRupee className="size-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-bold">{b.patient.name}</span>
                        <span className="block truncate font-mono text-xs text-muted">
                          {b.number} · {formatTime(b.createdAt)}
                        </span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="block font-extrabold tabular-nums">{rupees(b.total)}</span>
                        <span className={cn("mt-0.5 inline-block rounded-full px-2 py-0.5 text-[0.7rem] font-bold", st.cls)}>{st.label}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="rounded-2xl bg-white/60 p-4 text-sm text-muted">No bills yet today.</p>
          )}
        </section>
      </div>
    </StaffShell>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<StaffLoading />}>
      <Billing {...props} />
    </Suspense>
  );
}
