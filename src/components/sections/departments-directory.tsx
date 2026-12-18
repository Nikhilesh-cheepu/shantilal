"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { IconName } from "@/data/departments";
import { DepartmentCard } from "./department-card";

type Item = {
  n: number;
  role: string;
  blurb: string;
  icon: IconName;
  pageSlug: string;
  doctors: string[];
};

export function DepartmentsDirectory({ items }: { items: Item[] }) {
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return items;
    return items.filter((i) => `${i.role} ${i.blurb} ${i.doctors.join(" ")}`.toLowerCase().includes(t));
  }, [items, q]);

  return (
    <div>
      <label className="relative block max-w-xl">
        <span className="sr-only">Search departments or doctors</span>
        <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search a department, doctor or condition…"
          className="w-full rounded-full border border-line bg-white py-4 pl-14 pr-6 text-base outline-none pointer-fine:text-[0.95rem] focus:border-trust focus:ring-4 focus:ring-trust/10"
        />
      </label>
      <p className="mt-4 font-mono text-xs text-muted" aria-live="polite">
        {results.length} of {items.length} departments
      </p>

      {results.length ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((i) => (
            <DepartmentCard
              key={i.n}
              href={`/departments/${i.pageSlug}`}
              title={i.role}
              blurb={i.blurb}
              icon={i.icon}
              meta={`${String(i.n).padStart(2, "0")} · ${i.doctors.length > 1 ? `${i.doctors.length} doctors` : i.doctors[0].startsWith("Dr.") ? i.doctors[0] : "In-house"}`}
            />
          ))}
        </div>
      ) : (
        <p className="mt-12 rounded-3xl border border-dashed border-line p-10 text-center text-muted">
          No match. Try another word, or call us and we&apos;ll point you to the right doctor.
        </p>
      )}
    </div>
  );
}
