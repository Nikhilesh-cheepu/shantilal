"use client";

import { useEffect, useState } from "react";

type Doctor = {
  id: string;
  name: string;
  department: string | null;
  waiting: number;
};

/** Remembers the last doctor chosen at this desk — most check-ins repeat the same doctor. */
export function DoctorSelect({
  doctors,
  name = "doctorId",
  className,
}: {
  doctors: Doctor[];
  name?: string;
  className?: string;
}) {
  const [value, setValue] = useState("");

  useEffect(() => {
    const last = localStorage.getItem("sh_last_doctor");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restore desk preference after hydration
    if (last && doctors.some((d) => d.id === last)) setValue(last);
  }, [doctors]);

  return (
    <select
      name={name}
      required
      value={value}
      onChange={(e) => {
        setValue(e.target.value);
        localStorage.setItem("sh_last_doctor", e.target.value);
      }}
      className={className}
    >
      <option value="" disabled>
        Choose doctor…
      </option>
      {doctors.map((d) => (
        <option key={d.id} value={d.id}>
          {d.name} — {d.department}
          {d.waiting ? ` (${d.waiting} waiting)` : ""}
        </option>
      ))}
    </select>
  );
}
