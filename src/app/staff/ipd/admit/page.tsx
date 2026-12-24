import Link from "next/link";
import { Suspense } from "react";
import { Search, UserPlus } from "lucide-react";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { LiveSearchInput } from "@/components/staff/live-search";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff/session";
import { cn } from "@/lib/utils";
import { AdmitForm } from "./admit-form";

export const metadata = { title: "Admit patient" };

type Props = { searchParams: Promise<{ q?: string; uhid?: string; bed?: string }> };

async function Admit({ searchParams }: Props) {
  const staff = await requireStaff(["NURSE", "DOCTOR", "RECEPTION"]);
  const { q, uhid, bed } = await searchParams;
  const term = q?.trim();

  const [patient, found, wards, doctors, occupied] = await Promise.all([
    uhid ? db.patient.findUnique({ where: { uhid: uhid.toUpperCase() } }) : Promise.resolve(null),
    term && term.length >= 2
      ? db.patient.findMany({
          where: {
            OR: [
              { name: { contains: term, mode: "insensitive" } },
              { phone: { contains: term.replace(/\D/g, "") || term } },
              { uhid: { contains: term.toUpperCase() } },
            ],
          },
          take: 10,
          orderBy: { createdAt: "desc" },
        })
      : Promise.resolve([]),
    db.ward.findMany({ orderBy: { position: "asc" }, include: { beds: { where: { active: true }, orderBy: { label: "asc" } } } }),
    db.staff.findMany({ where: { role: "DOCTOR", active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, department: true } }),
    db.admission.findMany({ where: { status: "ADMITTED", bedId: { not: null } }, select: { bedId: true } }),
  ]);
  const taken = new Set(occupied.map((o) => o.bedId));
  const freeBeds = wards.flatMap((w) => w.beds.filter((b) => !taken.has(b.id)).map((b) => ({ id: b.id, label: `${w.name} · ${b.label}` })));
  const keep = (extra: Record<string, string>) => {
    const sp = new URLSearchParams({ ...(bed ? { bed } : {}), ...extra });
    return `/staff/ipd/admit?${sp}`;
  };

  return (
    <StaffShell staff={staff} title="Admit patient" active="/staff/ipd">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-start">
        <section className="min-w-0">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-muted">1 · Patient</h2>
          <form action="/staff/ipd/admit" className="flex gap-2">
            {bed ? <input type="hidden" name="bed" value={bed} /> : null}
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Find patient</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
              <LiveSearchInput
                defaultValue={term}
                placeholder="Name, phone or UHID"
                className="w-full rounded-2xl border border-line bg-white py-3.5 pl-12 pr-10 text-base outline-none focus:border-dept focus:ring-4 focus:ring-dept/15"
              />
            </label>
            <button className="shrink-0 rounded-2xl bg-dept px-5 font-bold text-white">Find</button>
          </form>
          {found.length ? (
            <ul className="mt-3 space-y-2">
              {found.map((p) => (
                <li key={p.id}>
                  <Link
                    href={keep({ uhid: p.uhid })}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl border bg-white p-3",
                      patient?.id === p.id ? "border-dept ring-2 ring-dept/20" : "border-line hover:border-dept/40",
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{p.name}</span>
                      <span className="block font-mono text-xs text-muted">
                        {p.uhid} · {p.phone}
                      </span>
                    </span>
                    <span className="text-sm font-bold text-dept">Choose</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : term ? (
            <p className="mt-3 rounded-2xl bg-white/60 p-4 text-sm text-muted">No match for “{term}”.</p>
          ) : null}
          <Link href="/staff/reception?new=1" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-dept">
            <UserPlus className="size-4" /> New patient? Register at Reception first
          </Link>
        </section>

        <section className="min-w-0">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-muted">2 · Admission</h2>
          {patient ? (
            <AdmitForm
              patient={{ id: patient.id, name: patient.name, uhid: patient.uhid }}
              doctors={doctors}
              beds={freeBeds}
              defaultBed={bed && freeBeds.some((b) => b.id === bed) ? bed : ""}
            />
          ) : (
            <p className="rounded-3xl border border-dashed border-line bg-white p-8 text-center text-muted">Find and choose the patient first.</p>
          )}
        </section>
      </div>
    </StaffShell>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<StaffLoading />}>
      <Admit {...props} />
    </Suspense>
  );
}
