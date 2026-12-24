import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowRight, BedDouble, ClipboardList, FlaskConical, Globe, Lock, Pill, ReceiptIndianRupee, ShieldCheck, Sparkles, Stethoscope } from "lucide-react";
import { PendingOverlay } from "@/components/staff/pending-overlay";
import { db } from "@/lib/db";
import { AREA_FOR_ROLE, AREA_ORDER, DEPT, openAccess, type AreaKey } from "@/lib/staff/departments";
import { rupeesShort } from "@/lib/staff/money";
import { ROLE_HOME, getStaff } from "@/lib/staff/session";
import { formatDate, todayIST } from "@/lib/staff/time";
import { cn } from "@/lib/utils";
import { chooseRole } from "./_actions/auth";
import { PhoneLogin } from "./phone-login";

export const metadata = { title: "Choose your counter" };

const ICON = {
  DOCTOR: Stethoscope,
  RECEPTION: ClipboardList,
  BILLING: ReceiptIndianRupee,
  PHARMACY: Pill,
  LAB: FlaskConical,
  WARDS: BedDouble,
  WEBSITE: Globe,
  ADMIN: ShieldCheck,
} as const;

function greeting() {
  const h = Number(new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date()));
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

async function Picker() {
  await connection();
  const me = await getStaff();
  const open = openAccess();
  const allowed = (area: AreaKey) => open || me?.role === "ADMIN" || (!!me && DEPT[area].role === me.role);
  const tiles = AREA_ORDER.filter(allowed);
  const extras = (["WEBSITE", "ADMIN"] as const).filter(allowed);
  const day = todayIST();
  const since = new Date(`${day}T00:00:00+05:30`);
  const [counts, collected, labPending, beds, occupied, newLeads] = me || open
    ? await Promise.all([
        db.visit.groupBy({ by: ["status"], where: { day }, _count: true }),
        db.payment.aggregate({ where: { createdAt: { gte: since }, bill: { status: "ACTIVE" } }, _sum: { amount: true } }),
        db.labOrder.count({ where: { status: { in: ["ORDERED", "SAMPLE_TAKEN"] } } }),
        db.bed.count({ where: { active: true } }),
        db.admission.count({ where: { status: "ADMITTED" } }),
        db.lead.count({ where: { status: "NEW" } }),
      ])
    : [[], null, 0, 0, 0, 0];
  const n = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  const stat: Record<AreaKey, string | null> = me || open
    ? {
        DOCTOR: `${n("WAITING") + n("IN_CONSULT")} waiting`,
        RECEPTION: `${counts.reduce((a, c) => a + (c.status === "CANCELLED" ? 0 : c._count), 0)} today`,
        BILLING: `${rupeesShort(collected?._sum.amount ?? 0)} today`,
        PHARMACY: `${n("COMPLETED")} to give`,
        LAB: `${labPending} pending`,
        WARDS: `${beds - occupied} of ${beds} beds free`,
        WEBSITE: newLeads ? `${newLeads} new ${newLeads === 1 ? "request" : "requests"} to call` : null,
        ADMIN: null,
      }
    : { DOCTOR: null, RECEPTION: null, BILLING: null, PHARMACY: null, LAB: null, WARDS: null, WEBSITE: null, ADMIN: null };

  return (
    <main className="relative min-h-dvh overflow-hidden bg-[#F7F5EF]">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 -top-32 size-[28rem] rounded-full bg-teal-300/30 blur-3xl" />
        <div className="absolute -right-24 top-10 size-[26rem] rounded-full bg-violet-300/30 blur-3xl" />
        <div className="absolute -right-20 bottom-0 size-[22rem] rounded-full bg-amber-200/40 blur-3xl" />
        <div className="absolute -bottom-40 left-1/3 size-[30rem] rounded-full bg-blue-300/30 blur-3xl" />
      </div>

      <div className="px-safe pt-safe relative mx-auto flex min-h-dvh max-w-6xl flex-col pb-[calc(2rem+env(safe-area-inset-bottom,0px))]">
        <header className="flex flex-wrap items-center justify-between gap-3 py-5 short:py-3">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-teal-500 to-blue-600 font-extrabold text-white shadow-lg shadow-teal-600/20">
              SH
            </span>
            <div className="leading-tight">
              <p className="font-extrabold tracking-tight">Shantilal Hospital</p>
              <p className="text-xs text-muted">{formatDate(new Date())}</p>
            </div>
          </div>
          {open ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-800 ring-1 ring-amber-200">
              <Sparkles className="size-3.5" /> Test mode · no passwords
            </span>
          ) : null}
        </header>

        <div className="flex flex-1 flex-col justify-center py-6 short:py-2">
          <p className="text-sm font-semibold text-muted">{greeting()} 👋</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-5xl short:text-2xl">
            {me || open ? "Choose your counter" : "Staff login"}
          </h1>
          {me ? (
            <Link
              href={ROLE_HOME[me.role]}
              className="mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold shadow-sm ring-1 ring-line hover:ring-ink/20"
            >
              Continue as <span style={{ color: DEPT[AREA_FOR_ROLE[me.role]].color }}>{me.name}</span> <ArrowRight className="size-4" />
            </Link>
          ) : (
            <>
              <PhoneLogin
                doctors={await db.staff.findMany({
                  where: { role: "DOCTOR", active: true, phone: null },
                  orderBy: { name: "asc" },
                  select: { id: true, name: true, department: true },
                })}
              />
              {!open ? (
                <p className="mt-4 text-sm text-muted">
                  New staff: log in with your number and the admin will give you access.{" "}
                  <Link href="/staff/enter/admin" className="inline-flex min-h-11 items-center gap-1 font-semibold text-ink underline">
                    <Lock className="size-3.5" /> Admin login
                  </Link>
                </p>
              ) : null}
            </>
          )}

          {tiles.length ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 md:gap-5 short:mt-3 short:grid-cols-6 short:gap-2">
            {tiles.map((area) => {
              const d = DEPT[area];
              const Icon = ICON[area];
              return (
                <form key={area} action={chooseRole}>
                  <input type="hidden" name="area" value={area} />
                  <button
                    className={cn(
                      "group relative flex min-h-40 w-full flex-col items-start justify-between gap-3 overflow-hidden rounded-3xl bg-gradient-to-br p-4 text-left text-white shadow-xl transition duration-300 hover:-translate-y-1 hover:shadow-2xl active:scale-[0.98] sm:min-h-44 sm:p-5 md:min-h-52 md:p-6 lg:min-h-56 short:min-h-0 short:gap-1.5 short:rounded-2xl short:p-3",
                      d.gradient,
                    )}
                    style={{ boxShadow: `0 24px 48px -24px ${d.color}` }}
                  >
                    <span aria-hidden className="absolute -right-10 -top-10 size-36 rounded-full bg-white/15 transition-transform duration-500 group-hover:scale-125" />
                    <span aria-hidden className="absolute -bottom-16 -left-10 size-40 rounded-full bg-black/10" />
                    <span className="relative grid size-12 shrink-0 place-items-center rounded-2xl bg-white/20 ring-1 ring-white/30 backdrop-blur sm:size-14 md:size-16 short:size-9 short:rounded-xl">
                      <Icon className="size-6 sm:size-7 md:size-8 short:size-5" strokeWidth={1.8} />
                    </span>
                    <span className="relative min-w-0 w-full">
                      <span className="flex items-center gap-2 text-lg font-extrabold leading-tight tracking-tight sm:text-2xl md:text-[1.7rem] short:text-sm">
                        {d.label}
                      </span>
                      <span className="mt-0.5 hidden text-sm text-white/80 sm:block short:hidden">{d.tagline}</span>
                      {stat[area] ? (
                        <span className="mt-2 inline-flex max-w-full truncate rounded-full bg-white/20 px-2.5 py-1 text-xs font-bold ring-1 ring-white/25 short:mt-1 short:px-2 short:py-0.5 short:text-[0.65rem]">
                          {stat[area]}
                        </span>
                      ) : null}
                    </span>
                    <ArrowRight className="absolute right-4 top-4 size-5 transition-transform group-hover:translate-x-1 sm:right-5 sm:top-5 short:hidden" />
                    <PendingOverlay />
                  </button>
                </form>
              );
            })}
          </div>
          ) : null}

          {extras.length ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 sm:gap-4 short:mt-3 short:gap-2">
            {extras.map((area) => {
              const title = area === "WEBSITE" ? "Website leads & Google Ads" : "Admin, prices & stock";
              const Icon = ICON[area];
              return (
                <form key={area} action={chooseRole}>
                  <input type="hidden" name="area" value={area} />
                  <button className="relative flex w-full items-center gap-4 overflow-hidden rounded-2xl bg-white/80 p-4 text-left shadow-sm ring-1 ring-line backdrop-blur transition hover:bg-white hover:ring-ink/15 short:p-3">
                    <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white", DEPT[area].gradient)}>
                      <Icon className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold">{title}</span>
                      <span className="block truncate text-sm text-muted">{stat[area] ?? DEPT[area].tagline}</span>
                    </span>
                    <ArrowRight className="size-5 text-muted" />
                    <PendingOverlay />
                  </button>
                </form>
              );
            })}
          </div>
          ) : null}
        </div>
      </div>
    </main>
  );
}

export default function StaffHome() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#F7F5EF]" />}>
      <Picker />
    </Suspense>
  );
}
