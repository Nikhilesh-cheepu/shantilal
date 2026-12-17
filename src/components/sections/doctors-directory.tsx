"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { IconName } from "@/data/departments";
import { cn } from "@/lib/utils";
import { DoctorCard } from "./doctor-card";

type Doc = { name: string; qualifications: string; role: string; pageSlug: string; icon: IconName };

export function DoctorsDirectory({ doctors, roles }: { doctors: Doc[]; roles: string[] }) {
  const [q, setQ] = useState("");
  const [role, setRole] = useState("All");

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    return doctors.filter(
      (d) => (role === "All" || d.role === role) && (!t || `${d.name} ${d.qualifications} ${d.role}`.toLowerCase().includes(t)),
    );
  }, [doctors, q, role]);

  return (
    <div>
      <label className="relative block max-w-xl">
        <span className="sr-only">Search doctors</span>
        <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name, qualification or specialty…"
          className="w-full rounded-full border border-line bg-white py-4 pl-14 pr-6 text-[0.95rem] outline-none focus:border-trust focus:ring-4 focus:ring-trust/10"
        />
      </label>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by specialty">
        {["All", ...roles].map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={role === r}
            onClick={() => setRole(r)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
              role === r ? "border-ink bg-ink text-white" : "border-line bg-white text-muted hover:border-ink/40",
            )}
          >
            {r}
          </button>
        ))}
      </div>

      <p className="mt-6 font-mono text-xs text-muted" aria-live="polite">
        {results.length} doctor{results.length === 1 ? "" : "s"}
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {results.map((d) => (
          <DoctorCard key={d.name} {...d} href={`/departments/${d.pageSlug}`} />
        ))}
      </div>
      {!results.length ? (
        <p className="mt-8 rounded-3xl border border-dashed border-line p-10 text-center text-muted">No doctors match your search.</p>
      ) : null}
    </div>
  );
}
