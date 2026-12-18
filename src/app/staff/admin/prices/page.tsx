import Link from "next/link";
import { Suspense } from "react";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { SubmitButton } from "@/components/staff/submit-button";
import { db } from "@/lib/db";
import { roomGstRate } from "@/lib/staff/money";
import { requireStaff } from "@/lib/staff/session";
import { cn } from "@/lib/utils";
import { saveDoctorFee, saveMedicinePrice, saveService, saveWard } from "../../_actions/prices";

export const metadata = { title: "Prices & charges" };

const TABS = [
  { key: "services", label: "Tests & services" },
  { key: "doctors", label: "Doctor fees" },
  { key: "medicines", label: "Medicines" },
  { key: "wards", label: "Rooms" },
] as const;

const KINDS = [
  ["CONSULTATION", "Consultation"],
  ["LAB", "Lab test"],
  ["SCAN", "Scan / ECG"],
  ["PROCEDURE", "Procedure"],
  ["OTHER", "Other"],
] as const;

const field = "h-11 rounded-xl border border-line bg-white px-3 text-base outline-none focus:border-dept";
const money = (paise: number) => (paise / 100).toString();

type Props = { searchParams: Promise<{ tab?: string }> };

function Gst({ value }: { value: number }) {
  return (
    <select name="gstRate" defaultValue={value} aria-label="GST" className={cn(field, "w-28")}>
      {[0, 5, 12, 18].map((g) => (
        <option key={g} value={g}>
          {g ? `GST ${g}%` : "Exempt"}
        </option>
      ))}
    </select>
  );
}

function Rupee({ name, value, label }: { name: string; value: number; label: string }) {
  return (
    <label className={cn(field, "flex w-32 items-center gap-1 px-2")}>
      <span className="text-muted">₹</span>
      <input name={name} inputMode="decimal" defaultValue={money(value)} aria-label={label} className="h-full min-w-0 flex-1 self-stretch bg-transparent font-mono outline-none" />
    </label>
  );
}

const save = "h-11 rounded-xl bg-dept px-4 text-sm font-bold text-white";

async function Prices({ searchParams }: Props) {
  const staff = await requireStaff(["ADMIN"]);
  const tab = (await searchParams).tab ?? "services";

  return (
    <StaffShell staff={staff} title="Prices & charges" subtitle="Used to pre-fill every bill" active="/staff/admin">
      <nav className="no-scrollbar -mx-1 mb-5 flex gap-2 overflow-x-auto px-1">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/staff/admin/prices?tab=${t.key}`}
            className={cn(
              "flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm font-semibold",
              tab === t.key ? "bg-dept text-white" : "border border-line bg-white",
            )}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      <p className="mb-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
        Prices include GST. Consultations, tests and treatment are GST-exempt. Medicines sold to outpatients are usually 5%;
        medicines for admitted patients are billed GST-free automatically. Confirm rates with your CA.
      </p>
      {tab === "doctors" ? <Doctors /> : tab === "medicines" ? <Medicines /> : tab === "wards" ? <Wards /> : <Services />}
    </StaffShell>
  );
}

async function Services() {
  const services = await db.service.findMany({ orderBy: [{ kind: "asc" }, { name: "asc" }] });
  return (
    <div className="space-y-2">
      <form action={saveService} className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-dept/40 bg-white p-3">
        <input name="name" required placeholder="New item name" className={cn(field, "min-w-0 flex-1 basis-48")} />
        <select name="kind" defaultValue="LAB" className={field} aria-label="Type">
          {KINDS.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <Rupee name="price" value={0} label="Price" />
        <Gst value={0} />
        <SubmitButton className={save}>Add</SubmitButton>
      </form>
      {services.map((s) => (
        <form key={s.id} action={saveService} className={cn("flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-white p-3", !s.active && "opacity-60")}>
          <input type="hidden" name="id" value={s.id} />
          <input name="name" defaultValue={s.name} aria-label="Name" className={cn(field, "min-w-0 flex-1 basis-48 font-semibold")} />
          <select name="kind" defaultValue={s.kind} className={field} aria-label="Type">
            {KINDS.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
          <Rupee name="price" value={s.price} label="Price" />
          <Gst value={s.gstRate} />
          <select name="active" defaultValue={s.active ? "on" : "off"} className={field} aria-label="In use">
            <option value="on">In use</option>
            <option value="off">Hidden</option>
          </select>
          <SubmitButton className={save}>Save</SubmitButton>
        </form>
      ))}
    </div>
  );
}

async function Doctors() {
  const doctors = await db.staff.findMany({ where: { role: "DOCTOR" }, orderBy: { name: "asc" } });
  return (
    <ul className="grid gap-2 lg:grid-cols-2">
      {doctors.map((d) => (
        <li key={d.id}>
          <form action={saveDoctorFee} className="flex items-center gap-2 rounded-2xl border border-line bg-white p-3">
            <input type="hidden" name="id" value={d.id} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{d.name}</span>
              <span className="block truncate text-xs text-muted">{d.department}</span>
            </span>
            <Rupee name="fee" value={d.fee ?? 0} label={`Fee for ${d.name}`} />
            <SubmitButton className={save}>Save</SubmitButton>
          </form>
        </li>
      ))}
    </ul>
  );
}

async function Medicines() {
  const medicines = await db.medicine.findMany({ where: { active: true }, orderBy: { name: "asc" } });
  return (
    <ul className="space-y-2">
      {medicines.map((m) => (
        <li key={m.id}>
          <form action={saveMedicinePrice} className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-white p-3">
            <input type="hidden" name="id" value={m.id} />
            <span className="min-w-0 flex-1 basis-48">
              <span className="block truncate font-semibold">{m.name}</span>
              <span className="text-xs text-muted">price per {m.form === "Tablet" || m.form === "Capsule" || m.form === "Sachet" ? m.form.toLowerCase() : "pack"}</span>
            </span>
            <Rupee name="price" value={m.price} label={`Price of ${m.name}`} />
            <Gst value={m.gstRate} />
            <input name="hsn" defaultValue={m.hsn} aria-label="HSN" className={cn(field, "w-24 font-mono")} />
            <SubmitButton className={save}>Save</SubmitButton>
          </form>
        </li>
      ))}
    </ul>
  );
}

async function Wards() {
  const wards = await db.ward.findMany({ orderBy: { position: "asc" }, include: { _count: { select: { beds: true } } } });
  return (
    <ul className="grid gap-2 lg:grid-cols-2">
      {wards.map((w) => {
        const g = roomGstRate(w.dailyRate, w.icu);
        return (
          <li key={w.id}>
            <form action={saveWard} className="flex items-center gap-2 rounded-2xl border border-line bg-white p-3">
              <input type="hidden" name="id" value={w.id} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{w.name}</span>
                <span className="block text-xs text-muted">
                  {w._count.beds} beds · per day · {g ? "5% GST (non-ICU above ₹5,000)" : "GST-exempt"}
                </span>
              </span>
              <Rupee name="dailyRate" value={w.dailyRate} label={`Daily rate for ${w.name}`} />
              <SubmitButton className={save}>Save</SubmitButton>
            </form>
          </li>
        );
      })}
    </ul>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<StaffLoading />}>
      <Prices {...props} />
    </Suspense>
  );
}
