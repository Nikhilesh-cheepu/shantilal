import { z } from "zod";
import { doctorSlug, roster } from "@/data/departments";

export const slots = [
  { value: "morning", label: "Morning (9 AM – 12 PM)" },
  { value: "afternoon", label: "Afternoon (12 – 4 PM)" },
  { value: "evening", label: "Evening (4 – 9 PM)" },
  { value: "emergency", label: "Emergency — as soon as possible" },
] as const;

export const departmentOptions = [
  { value: "general", label: "Not sure / General consultation" },
  ...roster.map((r) => ({ value: doctorSlug(r.role), label: r.role })),
];

const validDepartments = new Set(departmentOptions.map((d) => d.value));

export const appointmentSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  phone: z
    .string()
    .trim()
    .transform((v) => {
      const d = v.replace(/\D/g, "");
      if (d.length === 12 && d.startsWith("91")) return d.slice(2);
      if (d.length === 11 && d.startsWith("0")) return d.slice(1);
      return d;
    })
    .refine((v) => /^[6-9]\d{9}$/.test(v), "Enter a valid 10-digit mobile number"),
  department: z.string().refine((v) => validDepartments.has(v), "Choose a department"),
  preferredDate: z
    .string()
    .optional()
    .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), "Invalid date"),
  preferredSlot: z.enum(["morning", "afternoon", "evening", "emergency"]),
  message: z.string().trim().max(500).optional(),
  /** Honeypot — must stay empty. */
  website: z.string().max(0).optional(),
});

export type AppointmentInput = z.input<typeof appointmentSchema>;
