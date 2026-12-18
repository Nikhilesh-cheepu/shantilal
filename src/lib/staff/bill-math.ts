import type { BillLineKind } from "@/generated/prisma/enums";
import { splitGst } from "./money";

export type BillLine = {
  kind: BillLineKind;
  name: string;
  code: string | null;
  qty: number;
  /** Paise per unit, GST included. */
  rate: number;
  gstRate: number;
};

export const SAC_HEALTHCARE = "999311";

/** Totals for a bill. A discount is spread across lines in proportion, so the GST on each line shrinks with it. */
export function totals(lines: BillLine[], discount: number) {
  const gross = lines.reduce((a, l) => a + l.qty * l.rate, 0);
  const d = Math.min(Math.max(0, discount), gross);
  const factor = gross ? (gross - d) / gross : 0;
  let gst = 0;
  const byRate = new Map<number, { taxable: number; cgst: number; sgst: number }>();
  for (const l of lines) {
    const net = Math.round(l.qty * l.rate * factor);
    const s = splitGst(net, l.gstRate);
    gst += s.tax;
    const r = byRate.get(l.gstRate) ?? { taxable: 0, cgst: 0, sgst: 0 };
    byRate.set(l.gstRate, { taxable: r.taxable + s.taxable, cgst: r.cgst + s.cgst, sgst: r.sgst + s.sgst });
  }
  const total = gross - d;
  return { gross, discount: d, total, gst, taxable: total - gst, byRate };
}

/** Days charged for a stay: every started 24 hours counts, minimum one. */
export function stayDays(from: Date, to: Date) {
  return Math.max(1, Math.ceil((to.getTime() - from.getTime()) / 86_400_000));
}
