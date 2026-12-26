import Link from "next/link";
import { Suspense } from "react";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { SubmitButton } from "@/components/staff/submit-button";
import { db } from "@/lib/db";
import { displayPhone } from "@/lib/staff/phone";
import { requireStaff } from "@/lib/staff/session";
import { todayIST } from "@/lib/staff/time";
import { grantAccess, rejectAccess, resetPin, setRole, toggleStaff } from "../_actions/admin";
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
  const [counts, staff, requests, lowStock] = await Promise.all([
    db.visit.groupBy({ by: ["status"], where: { day }, _count: true }),
    db.staff.findMany({ orderBy: [{ role: "asc" }, { name: "asc" }] }),
    db.accessRequest.findMany({ orderBy: { createdAt: "asc" } }),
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
        <>
        <Link
          href="/staff/admin/ads"
          className="inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white"
        >
          Google Ads report
        </Link>
        <Link
          href="/staff/admin/reports"
          className="inline-flex min-h-11 items-center rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-bold"
        >
          Updates & reports
        </Link>
        <Link
          href="/staff/admin/prices"
          className="inline-flex min-h-11 items-center rounded-xl bg-dept px-4 py-2.5 text-sm font-bold text-white"
        >
          Prices & charges
        </Link>
        </>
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

      {requests.length ? (
        <section className="mb-8">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-amber-700">
            Waiting for access · {requests.length}
          </h2>
          <ul className="divide-y divide-amber-200 rounded-2xl border border-amber-200 bg-amber-50">
            {requests.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 p-3">
                <div className="min-w-0 basis-full sm:basis-0 sm:flex-1">
                  <p className="truncate font-semibold">{r.name}</p>
                  <p className="text-xs text-muted">
                    {r.role ? (
                      <span className="mr-1 rounded-full bg-white px-2 py-0.5 font-bold text-amber-800 ring-1 ring-amber-200">
                        {r.staffId ? "Doctor (from list)" : `Says: ${ROLE_LABEL[r.role]}`}
                      </span>
                    ) : null}
                    <span className="font-mono">{displayPhone(r.phone)}</span> · verified by OTP
                  </p>
                </div>
                <form action={grantAccess} className="flex min-w-0 flex-1 gap-1 sm:flex-none">
                  <input type="hidden" name="requestId" value={r.id} />
                  <select
                    name="access"
                    required
                    defaultValue={
                      r.staffId && staff.some((s) => s.id === r.staffId && !s.phone)
                        ? `staff:${r.staffId}`
                        : r.role
                          ? `new:${r.role}`
                          : ""
                    }
                    className="min-h-10 w-full min-w-0 rounded-lg border border-line bg-white px-2 text-base pointer-coarse:min-h-11 pointer-fine:text-sm sm:w-64"
                  >
                    <option value="" disabled>
                      Give access as…
                    </option>
                    <optgroup label="New account">
                      {Object.entries(ROLE_LABEL).map(([role, label]) => (
                        <option key={role} value={`new:${role}`}>
                          {label}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Existing account (keeps history)">
                      {staff
                        .filter((s) => !s.phone)
                        .map((s) => (
                          <option key={s.id} value={`staff:${s.id}`}>
                            {s.name} · {ROLE_LABEL[s.role]}
                          </option>
                        ))}
                    </optgroup>
                  </select>
                  <SubmitButton className="min-h-10 shrink-0 rounded-lg bg-emerald-600 px-3 text-sm font-bold text-white pointer-coarse:min-h-11">
                    Approve
                  </SubmitButton>
                </form>
                <form action={rejectAccess}>
                  <input type="hidden" name="requestId" value={r.id} />
                  <SubmitButton className="min-h-10 rounded-lg border border-red-200 bg-white px-3 text-sm font-semibold text-red-700 pointer-coarse:min-h-11">
                    Deny
                  </SubmitButton>
                </form>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="min-w-0">
          {[
            { title: "Doctors", people: staff.filter((s) => s.role === "DOCTOR") },
            { title: "Other staff", people: staff.filter((s) => s.role !== "DOCTOR") },
          ].map((group) => (
          <details key={group.title} className="group mb-4 rounded-2xl border border-line bg-white">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-bold">
              <span>
                {group.title} · {group.people.length}
                <span className="ml-2 text-sm font-normal text-muted">
                  {group.people.filter((s) => s.phone).length} with mobile login
                </span>
              </span>
              <span className="text-sm font-semibold text-muted group-open:hidden">Show ▾</span>
              <span className="hidden text-sm font-semibold text-muted group-open:inline">Hide ▴</span>
            </summary>
          <ul className="divide-y divide-line border-t border-line">
            {group.people.map((s) => (
              <li
                key={s.id}
                className={`flex flex-wrap items-center gap-x-3 gap-y-2 p-3 ${s.active ? "" : "opacity-50"}`}
              >
                <div className="min-w-0 basis-full">
                  <p className="truncate font-semibold">{s.name}</p>
                  <p className="truncate text-xs text-muted">
                    {ROLE_LABEL[s.role]} ·{" "}
                    <span className="font-mono">{s.username}</span>
                    {s.department ? ` · ${s.department}` : ""}
                  </p>
                </div>
                <PhoneForm staffId={s.id} phone={s.phone} />
                {s.id !== me.id ? (
                  <form action={setRole} className="flex gap-1">
                    <input type="hidden" name="staffId" value={s.id} />
                    <select
                      name="role"
                      defaultValue={s.role}
                      aria-label={`Access for ${s.name}`}
                      className="min-h-10 rounded-lg border border-line bg-white px-2 text-base pointer-coarse:min-h-11 pointer-fine:text-sm"
                    >
                      {Object.entries(ROLE_LABEL).map(([role, label]) => (
                        <option key={role} value={role}>
                          {label}
                        </option>
                      ))}
                    </select>
                    <SubmitButton className="min-h-10 shrink-0 rounded-lg border border-line px-3 text-sm font-semibold pointer-coarse:min-h-11">
                      Set
                    </SubmitButton>
                  </form>
                ) : null}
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
          </details>
          ))}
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
