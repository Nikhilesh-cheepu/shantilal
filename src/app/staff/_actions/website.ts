"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff/session";

const schema = z.object({
  leadId: z.string().min(1),
  status: z.enum(["NEW", "CALLED", "BOOKED", "NO_ANSWER", "SPAM"]),
});

export async function setLeadStatus(form: FormData) {
  await requireStaff(["RECEPTION"]);
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return;
  await db.lead.update({ where: { id: parsed.data.leadId }, data: { status: parsed.data.status } });
  revalidatePath("/staff/website");
  revalidatePath("/staff");
}
