import type { Prisma } from "@/generated/prisma/client";

const SCANS = new Set(["ECG", "X-ray", "Ultrasound", "CT scan", "MRI", "2D Echo"]);

export async function kindOf(tx: Prisma.TransactionClient, test: string) {
  const s = await tx.service.findUnique({ where: { name: test }, select: { kind: true } });
  return s?.kind === "SCAN" || (!s && SCANS.has(test)) ? "SCAN" : "LAB";
}

/** Keep a visit's lab orders in step with the tests the doctor ticked. Finished orders are never removed. */
export async function syncVisitOrders(tx: Prisma.TransactionClient, visitId: string, patientId: string, tests: string[]) {
  const existing = await tx.labOrder.findMany({ where: { visitId } });
  const stale = existing.filter((o) => o.status === "ORDERED" && !tests.includes(o.test));
  if (stale.length) await tx.labOrder.deleteMany({ where: { id: { in: stale.map((o) => o.id) } } });
  for (const test of tests) {
    if (existing.some((o) => o.test === test && o.status !== "CANCELLED")) continue;
    await tx.labOrder.create({ data: { visitId, patientId, test, kind: await kindOf(tx, test) } });
  }
}
