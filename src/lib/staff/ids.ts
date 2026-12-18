import { randomBytes } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import { financialYear } from "./money";

async function next(tx: Prisma.TransactionClient, key: string) {
  const c = await tx.counter.upsert({
    where: { key },
    create: { key, value: 1 },
    update: { value: { increment: 1 } },
  });
  return c.value;
}

export async function nextUhid(tx: Prisma.TransactionClient) {
  return `SH-${String(await next(tx, "uhid")).padStart(6, "0")}`;
}

export async function nextToken(tx: Prisma.TransactionClient, day: string) {
  return next(tx, `token:${day}`);
}

/** GST invoices must be numbered consecutively within each financial year. */
export async function nextBillNo(tx: Prisma.TransactionClient) {
  const fy = financialYear();
  return `SH/${fy}/${String(await next(tx, `bill:${fy}`)).padStart(6, "0")}`;
}

export async function nextReceiptNo(tx: Prisma.TransactionClient) {
  const fy = financialYear();
  return `RC/${fy}/${String(await next(tx, `receipt:${fy}`)).padStart(6, "0")}`;
}

export async function nextAdmissionNo(tx: Prisma.TransactionClient) {
  const fy = financialYear();
  return `IP/${fy}/${String(await next(tx, `ip:${fy}`)).padStart(4, "0")}`;
}

/** 128-bit random id for links patients receive on WhatsApp. */
export const shareToken = () => randomBytes(16).toString("base64url");
