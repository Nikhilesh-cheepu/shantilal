import { Suspense } from "react";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { LiveSearchInput } from "@/components/staff/live-search";
import { SubmitButton } from "@/components/staff/submit-button";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff/session";
import { addStock } from "../../_actions/admin";
import { NewMedicineForm } from "./new-medicine-form";

export const metadata = { title: "Stock" };

type Props = { searchParams: Promise<{ q?: string; low?: string }> };

async function Stock({ searchParams }: Props) {
  const staff = await requireStaff(["PHARMACY"]);
  const { q, low } = await searchParams;
  const all = await db.medicine.findMany({
    where: {
      active: true,
      ...(q ? { name: { contains: q, mode: "insensitive" as const } } : {}),
    },
    orderBy: { name: "asc" },
  });
  const medicines = low ? all.filter((m) => m.stock <= m.lowStock) : all;
  const lowCount = all.filter((m) => m.stock <= m.lowStock).length;

  return (
    <StaffShell
      staff={staff}
      title="Medicine stock"
      active="/staff/admin/stock"
    >
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="min-w-0">
          <form className="mb-3 flex gap-2">
            <label className="relative min-w-0 flex-1">
              <LiveSearchInput
                defaultValue={q}
                placeholder="Search medicine"
                aria-label="Search medicine"
                className="w-full rounded-xl border border-line bg-white py-2.5 pl-4 pr-10 text-base outline-none focus:border-trust"
              />
            </label>
            {low ? <input type="hidden" name="low" value="1" /> : null}
            <button className="shrink-0 rounded-xl bg-dept px-4 font-bold text-white">
              Search
            </button>
          </form>
          <div className="mb-3 flex gap-2 text-sm">
            <a
              href="/staff/admin/stock"
              className={`inline-flex min-h-10 items-center rounded-full px-4 font-semibold pointer-coarse:min-h-11 ${low ? "border border-line bg-white" : "bg-dept text-white"}`}
            >
              All · {all.length}
            </a>
            <a
              href="/staff/admin/stock?low=1"
              className={`inline-flex min-h-10 items-center rounded-full px-4 font-semibold pointer-coarse:min-h-11 ${low ? "bg-red-600 text-white" : "border border-red-200 bg-red-50 text-red-700"}`}
            >
              Low · {lowCount}
            </a>
          </div>
          <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
            {medicines.map((m) => {
              const isLow = m.stock <= m.lowStock;
              return (
                <li key={m.id} className="flex items-center gap-2 p-3 sm:gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{m.name}</p>
                    <p className="text-xs text-muted">
                      {m.form} · alert at {m.lowStock}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 text-right font-mono text-lg font-bold sm:w-16 ${isLow ? "text-red-600" : ""}`}
                  >
                    {m.stock}
                  </span>
                  <form action={addStock} className="flex shrink-0 gap-1">
                    <input type="hidden" name="medicineId" value={m.id} />
                    <input
                      name="qty"
                      type="number"
                      inputMode="numeric"
                      required
                      placeholder="+ qty"
                      className="min-h-10 w-16 rounded-lg border border-line px-2 py-1.5 text-base pointer-coarse:min-h-11 pointer-fine:text-sm sm:w-20"
                    />
                    <SubmitButton className="min-h-10 rounded-lg bg-emerald px-3 text-sm font-bold text-white pointer-coarse:min-h-11">
                      Add
                    </SubmitButton>
                  </form>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-xs text-muted">
            Use a negative number (e.g. -5) to correct expired or damaged stock.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-muted">
            New medicine
          </h2>
          <NewMedicineForm />
        </section>
      </div>
    </StaffShell>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<StaffLoading />}>
      <Stock {...props} />
    </Suspense>
  );
}
