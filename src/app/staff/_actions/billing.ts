"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { totals } from "@/lib/staff/billing";
import { nextBillNo, nextReceiptNo } from "@/lib/staff/ids";
import { requireStaff } from "@/lib/staff/session";

const line = z.object({
  kind: z.enum(["CONSULTATION", "MEDICINE", "LAB", "SCAN", "PROCEDURE", "ROOM", "OTHER"]),
  name: z.string().trim().min(1).max(160),
  code: z.string().max(12).nullable(),
  qty: z.number().int().min(1).max(10000),
  rate: z.number().int().min(0).max(100_000_00),
  gstRate: z.number().int().refine((r) => [0, 5, 12, 18].includes(r)),
});

const payMode = z.enum(["CASH", "UPI", "CARD", "INSURANCE", "OTHER"]);

const billInput = z.object({
  patientId: z.string().min(1),
  visitId: z.string().nullable(),
  admissionId: z.string().nullable(),
  lines: z.array(line).min(1, "Add at least one item").max(200),
  discount: z.number().int().min(0),
  note: z.string().max(300).optional(),
  payment: z.object({ amount: z.number().int().min(0), mode: payMode, reference: z.string().max(60).optional() }),
});

export type BillInput = z.infer<typeof billInput>;

export async function createBill(input: BillInput): Promise<{ error: string } | undefined> {
  const staff = await requireStaff(["RECEPTION"]);
  const parsed = billInput.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the bill." };
  const data = parsed.data;
  const t = totals(data.lines, data.discount);
  if (t.total <= 0 && data.lines.every((l) => l.rate === 0)) return { error: "All items are ₹0 — add prices first." };
  const paid = Math.min(data.payment.amount, t.total);

  const bill = await db.$transaction(async (tx) => {
    const number = await nextBillNo(tx);
    const created = await tx.bill.create({
      data: {
        number,
        patientId: data.patientId,
        visitId: data.visitId,
        admissionId: data.admissionId,
        gross: t.gross,
        discount: t.discount,
        total: t.total,
        taxable: t.taxable,
        gst: t.gst,
        note: data.note || null,
        createdById: staff.id,
        items: {
          create: data.lines.map((l, position) => ({ ...l, amount: l.qty * l.rate, position })),
        },
      },
    });
    if (paid > 0) {
      await tx.payment.create({
        data: {
          receiptNo: await nextReceiptNo(tx),
          billId: created.id,
          amount: paid,
          mode: data.payment.mode,
          reference: data.payment.reference || null,
          receivedById: staff.id,
        },
      });
    }
    return created;
  });
  redirect(`/staff/billing/${bill.id}?new=1`);
}

export async function addPayment(form: FormData) {
  const staff = await requireStaff(["RECEPTION"]);
  const billId = String(form.get("billId") ?? "");
  const amount = Math.round(Number(form.get("amount")) * 100);
  const mode = payMode.parse(form.get("mode"));
  const bill = await db.bill.findUnique({ where: { id: billId }, include: { payments: true } });
  if (!bill || bill.status !== "ACTIVE" || !(amount > 0)) return;
  const due = bill.total - bill.payments.reduce((a, p) => a + p.amount, 0);
  const take = Math.min(amount, due);
  if (take <= 0) return;
  await db.$transaction(async (tx) => {
    await tx.payment.create({
      data: {
        receiptNo: await nextReceiptNo(tx),
        billId,
        amount: take,
        mode,
        reference: String(form.get("reference") ?? "").slice(0, 60) || null,
        receivedById: staff.id,
      },
    });
  });
  revalidatePath(`/staff/billing/${billId}`);
}

/** GST invoices are never deleted — a cancelled bill keeps its number and shows as cancelled. */
export async function cancelBill(form: FormData) {
  await requireStaff(["RECEPTION"]);
  const billId = String(form.get("billId") ?? "");
  await db.bill.updateMany({ where: { id: billId, status: "ACTIVE" }, data: { status: "CANCELLED", cancelledAt: new Date() } });
  revalidatePath(`/staff/billing/${billId}`);
}

export async function findPatientForBill(form: FormData) {
  await requireStaff(["RECEPTION"]);
  const q = String(form.get("q") ?? "").trim();
  redirect(`/staff/billing?q=${encodeURIComponent(q)}`);
}
