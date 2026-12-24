import type { Role } from "@/generated/prisma/enums";

type Area = {
  label: string;
  tagline: string;
  href: string;
  /** Account type a tile signs in as. */
  role: Role;
  color: string;
  deep: string;
  gradient: string;
};

/** Each staff area has its own colour so people always know which counter they are on. */
export const DEPT = {
  DOCTOR: {
    label: "Doctor",
    tagline: "Patient queue & prescriptions",
    href: "/staff/doctor",
    role: "DOCTOR",
    color: "#0d9488",
    deep: "#0f766e",
    gradient: "from-emerald-500 via-teal-600 to-cyan-600",
  },
  RECEPTION: {
    label: "Reception",
    tagline: "Register & check in patients",
    href: "/staff/reception",
    role: "RECEPTION",
    color: "#2563eb",
    deep: "#1d4ed8",
    gradient: "from-blue-500 via-blue-600 to-indigo-600",
  },
  BILLING: {
    label: "Billing",
    tagline: "GST bills, payments & receipts",
    href: "/staff/billing",
    role: "RECEPTION",
    color: "#d97706",
    deep: "#b45309",
    gradient: "from-amber-400 via-orange-500 to-orange-600",
  },
  PHARMACY: {
    label: "Pharmacy",
    tagline: "Give medicines & manage stock",
    href: "/staff/pharmacy",
    role: "PHARMACY",
    color: "#7c3aed",
    deep: "#6d28d9",
    gradient: "from-fuchsia-500 via-violet-600 to-purple-700",
  },
  LAB: {
    label: "Lab & Scans",
    tagline: "Test orders & results",
    href: "/staff/lab",
    role: "LAB",
    color: "#0891b2",
    deep: "#0e7490",
    gradient: "from-cyan-400 via-sky-500 to-sky-700",
  },
  WARDS: {
    label: "Wards",
    tagline: "Beds, admissions & discharge",
    href: "/staff/ipd",
    role: "NURSE",
    color: "#e11d48",
    deep: "#be123c",
    gradient: "from-orange-500 via-rose-500 to-pink-600",
  },
  WEBSITE: {
    label: "Website",
    tagline: "Leads, calls & Google Ads results",
    href: "/staff/website",
    role: "RECEPTION",
    color: "#4f46e5",
    deep: "#4338ca",
    gradient: "from-sky-500 via-indigo-500 to-violet-600",
  },
  ADMIN: {
    label: "Admin",
    tagline: "Staff, prices & today's numbers",
    href: "/staff/admin",
    role: "ADMIN",
    color: "#334155",
    deep: "#1e293b",
    gradient: "from-slate-500 via-slate-700 to-zinc-800",
  },
} satisfies Record<string, Area>;

export type AreaKey = keyof typeof DEPT;

export const AREA_ORDER: AreaKey[] = ["DOCTOR", "RECEPTION", "BILLING", "PHARMACY", "LAB", "WARDS"];

export const AREA_FOR_ROLE: Record<Role, AreaKey> = {
  ADMIN: "ADMIN",
  RECEPTION: "RECEPTION",
  DOCTOR: "DOCTOR",
  PHARMACY: "PHARMACY",
  LAB: "LAB",
  NURSE: "WARDS",
};

/** Which area a staff screen belongs to, from its nav path. */
export function deptForPath(path: string): AreaKey {
  if (path.startsWith("/staff/admin/stock")) return "PHARMACY";
  if (path.startsWith(DEPT.WEBSITE.href)) return "WEBSITE";
  for (const key of AREA_ORDER) if (path.startsWith(DEPT[key].href)) return key;
  return "ADMIN";
}

export function initials(name: string) {
  return name
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

const AVATAR = [
  "from-teal-400 to-emerald-600",
  "from-sky-400 to-blue-600",
  "from-violet-400 to-purple-600",
  "from-rose-400 to-pink-600",
  "from-amber-400 to-orange-600",
  "from-cyan-400 to-teal-600",
  "from-fuchsia-400 to-violet-600",
  "from-lime-400 to-green-600",
];

/** Stable gradient per name, so a person keeps the same avatar colour everywhere. */
export function avatarGradient(name: string) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return AVATAR[h % AVATAR.length];
}

/** Testing phase: staff screens open without a PIN. Turn off by removing STAFF_OPEN_ACCESS. */
export function openAccess() {
  return process.env.STAFF_OPEN_ACCESS === "true";
}
