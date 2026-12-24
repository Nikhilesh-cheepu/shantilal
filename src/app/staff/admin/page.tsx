import Link from "next/link";
import { Suspense } from "react";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { SubmitButton } from "@/components/staff/submit-button";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff/session";
import { todayIST } from "@/lib/staff/time";
import { resetPin, toggleStaff } from "../_actions/admin";
import { NewStaffForm } from "./new-staff-form";
import { PhoneForm } from "./phone-form";

export const metadata = { title: "Admin" };

const ROLE_LABEL = {
  ADMIN: "Admin",
  RECEPTION: "Reception",
  DOCTOR: "Doctor",
  PHARMACY: "Pharmacy",
  LAB: "Lab",
  NURSE: "Ward nurse",
} as const;

async function Admin() {
  const me = await requireStaff(["ADMIN"]);
  const day = todayIST();
  const [counts, staff, lowStock] = await Promise.all([
    db.visit.groupBy({ by: ["status"], where: { day }, _count: true }),
    db.staff.findMany({ orderBy: [{ role: "asc" }, { name: "asc" }] }),
    db.medicine.findMany({
      where: { active: true },
      select: { stock: true, lowStock: true },
    }),
  ]);
  const count = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  const total = counts.reduce(
    (a, c) => a + (c.status === "CANCELLED" ? 0 : c._count),
    0,
  );
  const low = lowStock.filter((m) => m.stock <= m.lowStock).length;

  const stats = [
    { label: "Patients today", value: total },
    {
      label: "Waiting / with doctor",
      value: count("WAITING") + count("IN_CONSULT"),
    },
    { label: "At pharmacy", value: count("COMPLETED") },
    { label: "Completed", value: count("DISPENSED") },
  ];

  return (
    <StaffShell
      staff={me}
      title="Admin"
      active="/staff/admin"
      actions={
        <Link
          href="/staff/admin/prices"
          className="inline-flex min-h-11 items-center rounded-xl bg-dept px-4 py-2.5 text-sm font-bold text-white"
        >
          Prices & charges
        </Link>
      }
    >
      <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-line bg-white p-4"
          >
            <p className="text-3xl font-extrabold">{s.value}</p>
            <p className="text-sm text-muted">{s.label}</p>
          </div>
        ))}
        <Link
          href="/staff/admin/stock"
          className={`rounded-2xl border p-4 ${low ? "border-red-200 bg-red-50" : "border-line bg-white"}`}
        >
          <p className={`text-3xl font-extrabold ${low ? "text-red-700" : ""}`}>
            {low}
          </p>
          <p className="text-sm text-muted">Medicines low on stock →</p>
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="min-w-0">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-muted">
            Staff · {staff.length}
          </h2>
          <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
            {staff.map((s) => (
              <li
                key={s.id}
                className={`flex flex-wrap items-center gap-x-3 gap-y-2 p-3 ${s.active ? "" : "opacity-50"}`}
              >
                <div className="min-w-0 basis-full sm:basis-0 sm:flex-1">
                  <p className="truncate font-semibold">{s.name}</p>
                  <p className="truncate text-xs text-muted">
                    {ROLE_LABEL[s.role]} ·{" "}
                    <span className="font-mono">{s.username}</span>
                    {s.department ? ` · ${s.department}` : ""}
                  </p>
                </div>
                <PhoneForm staffId={s.id} phone={s.phone} />
                <form
                  action={resetPin}
                  className="flex min-w-0 flex-1 gap-1 sm:flex-none"
                >
                  <input type="hidden" name="staffId" value={s.id} />
                  <input
                    name="pin"
                    inputMode="numeric"
                    pattern="\d{4,6}"
                    required
                    placeholder="New PIN"
                    className="min-h-10 w-full min-w-0 rounded-lg border border-line px-2 py-1.5 text-base pointer-coarse:min-h-11 pointer-fine:text-sm sm:w-28"
                  />
                  <SubmitButton className="min-h-10 shrink-0 rounded-lg border border-line px-3 text-sm font-semibold pointer-coarse:min-h-11">
                    Set PIN
                  </SubmitButton>
                </form>
                {s.id !== me.id ? (
                  <form action={toggleStaff}>
                    <input type="hidden" name="staffId" value={s.id} />
                    <SubmitButton className="min-h-10 rounded-lg border border-line px-3 py-1.5 text-sm font-semibold pointer-coarse:min-h-11">
                      {s.active ? "Disable" : "Enable"}
                    </SubmitButton>
                  </form>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-muted">
            Add staff
          </h2>
          <NewStaffForm />
        </section>
      </div>
    </StaffShell>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<StaffLoading />}>
      <Admin />
    </Suspense>
  );
}
