import { stayDays } from "./bill-math";

export function stayDaysLabel(a: { admittedAt: Date; dischargedAt: Date | null }) {
  const d = stayDays(a.admittedAt, a.dischargedAt ?? new Date());
  return `${d} day${d === 1 ? "" : "s"}`;
}

export type Vitals = { bp?: string; pulse?: string; temp?: string; spo2?: string; sugar?: string };

export const VITAL_FIELDS = [
  { key: "bp", label: "BP", placeholder: "120/80", unit: "mmHg" },
  { key: "pulse", label: "Pulse", placeholder: "78", unit: "/min" },
  { key: "temp", label: "Temp", placeholder: "98.6", unit: "°F" },
  { key: "spo2", label: "SpO₂", placeholder: "98", unit: "%" },
  { key: "sugar", label: "Sugar", placeholder: "140", unit: "mg/dL" },
] as const;
