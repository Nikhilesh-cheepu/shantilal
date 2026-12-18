import type { BillLineKind } from "@/generated/prisma/enums";
import { db } from "@/lib/db";
import { SAC_HEALTHCARE, stayDays, type BillLine } from "./bill-math";
import { roomGstRate } from "./money";

export { stayDays, totals, type BillLine } from "./bill-math";

/** Pre-filled lines for an OPD visit: consultation, medicines (as given at the pharmacy) and ordered tests. */
export async function visitLines(visitId: string): Promise<BillLine[]> {
  const visit = await db.visit.findUnique({
    where: { id: visitId },
    include: {
      doctor: { select: { name: true, fee: true } },
      items: { orderBy: { position: "asc" }, include: { medicine: true } },
      labOrders: { where: { status: { not: "CANCELLED" } } },
    },
  });
  if (!visit) return [];
  const lines: BillLine[] = [];
  if (visit.doctor.fee) {
    lines.push({
      kind: "CONSULTATION",
      name: `Consultation · ${visit.doctor.name}`,
      code: SAC_HEALTHCARE,
      qty: 1,
      rate: visit.doctor.fee,
      gstRate: 0,
    });
  }
  for (const i of visit.items) {
    const qty = visit.status === "DISPENSED" ? i.dispensed : i.quantity;
    if (!i.medicine || qty <= 0) continue;
    lines.push({
      kind: "MEDICINE",
      name: i.medicine.name,
      code: i.medicine.hsn,
      qty,
      rate: i.medicine.price,
      gstRate: i.medicine.gstRate,
    });
  }
  const testNames = visit.labOrders.length ? visit.labOrders.map((o) => o.test) : visit.tests;
  lines.push(...(await testLines(testNames)));
  return lines;
}

async function testLines(names: string[]): Promise<BillLine[]> {
  if (!names.length) return [];
  const services = await db.service.findMany({ where: { name: { in: names }, active: true } });
  return names.map((name) => {
    const s = services.find((x) => x.name === name);
    return {
      kind: s?.kind === "SCAN" ? "SCAN" : "LAB",
      name,
      code: s?.sac ?? SAC_HEALTHCARE,
      qty: 1,
      rate: s?.price ?? 0,
      gstRate: s?.gstRate ?? 0,
    };
  });
}

/** Pre-filled lines for an admission: room days, nursing, tests. Medicines for admitted patients are part of exempt care. */
export async function admissionLines(admissionId: string): Promise<BillLine[]> {
  const a = await db.admission.findUnique({
    where: { id: admissionId },
    include: { bed: { include: { ward: true } }, labOrders: { where: { status: { not: "CANCELLED" } } } },
  });
  if (!a) return [];
  const days = stayDays(a.admittedAt, a.dischargedAt ?? new Date());
  const lines: BillLine[] = [];
  if (a.bed) {
    const w = a.bed.ward;
    lines.push({
      kind: "ROOM",
      name: `${w.name} · bed ${a.bed.label} (per day)`,
      code: "996311",
      qty: days,
      rate: w.dailyRate,
      gstRate: roomGstRate(w.dailyRate, w.icu),
    });
  }
  const nursing = await db.service.findFirst({ where: { name: { startsWith: "Nursing" }, active: true } });
  if (nursing) {
    lines.push({ kind: "OTHER", name: nursing.name, code: nursing.sac, qty: days, rate: nursing.price, gstRate: nursing.gstRate });
  }
  lines.push(...(await testLines(a.labOrders.map((o) => o.test))));
  return lines;
}

/** Everything the bill builder can add by search. */
export async function catalogue(forAdmission: boolean) {
  const [services, medicines] = await Promise.all([
    db.service.findMany({ where: { active: true }, orderBy: [{ kind: "asc" }, { name: "asc" }] }),
    db.medicine.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);
  const items: (BillLine & { key: string; group: string })[] = [
    ...services.map((s) => ({
      key: `s:${s.id}`,
      group: s.kind === "CONSULTATION" ? "Consultation" : s.kind === "LAB" ? "Lab" : s.kind === "SCAN" ? "Scan" : s.kind === "PROCEDURE" ? "Procedure" : "Other",
      kind: (s.kind === "CONSULTATION" ? "CONSULTATION" : s.kind) as BillLineKind,
      name: s.name,
      code: s.sac,
      qty: 1,
      rate: s.price,
      gstRate: s.gstRate,
    })),
    ...medicines.map((m) => ({
      key: `m:${m.id}`,
      group: "Medicine",
      kind: "MEDICINE" as const,
      name: m.name,
      code: m.hsn,
      qty: 1,
      rate: m.price,
      gstRate: forAdmission ? 0 : m.gstRate,
    })),
  ];
  return items;
}
