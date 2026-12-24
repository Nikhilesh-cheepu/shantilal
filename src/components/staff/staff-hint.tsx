"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The real staff session cookie is scoped to /staff, so the public site can't see it. This readable cookie only says
 * "a staff member uses this browser" so the public header can offer a shortcut; /staff still checks the real session.
 */
export const STAFF_HINT_COOKIE = "sh_staff_hint";
const MAX_AGE = 60 * 60 * 14;

const HOME: Record<string, { href: string; label: string }> = {
  ADMIN: { href: "/staff/admin", label: "Admin" },
  DOCTOR: { href: "/staff/doctor", label: "Doctor" },
  RECEPTION: { href: "/staff/reception", label: "Reception" },
  PHARMACY: { href: "/staff/pharmacy", label: "Pharmacy" },
  LAB: { href: "/staff/lab", label: "Lab" },
  NURSE: { href: "/staff/ipd", label: "Wards" },
};

/** Rendered inside the staff dashboard: remembers the role for the public header. */
export function StaffHintCookie({ role }: { role: string }) {
  useEffect(() => {
    const secure = location.protocol === "https:" ? "; secure" : "";
    document.cookie = `${STAFF_HINT_COOKIE}=${role}; path=/; max-age=${MAX_AGE}; samesite=lax${secure}`;
  }, [role]);
  return null;
}

const subscribe = () => () => {};
const readRole = () => document.cookie.match(new RegExp(`(?:^|; )${STAFF_HINT_COOKIE}=([A-Z]+)`))?.[1] ?? null;

/** Public-site shortcut back to the staff dashboard, shown only in a browser where staff are logged in. */
export function StaffSwitch({ className, onClick, big }: { className?: string; onClick?: () => void; big?: boolean }) {
  const role = useSyncExternalStore(subscribe, readRole, () => null);
  const home = role ? HOME[role] : undefined;
  if (!home) return null;
  return (
    <Link
      href={home.href}
      prefetch={false}
      onClick={onClick}
      aria-label={`Open ${home.label} dashboard`}
      title={`${home.label} dashboard`}
      className={cn(
        big
          ? "flex items-center gap-3 border-b border-line py-5 text-3xl font-extrabold tracking-tight text-blue-700 short:py-3 short:text-xl"
          : "inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-blue-600 px-3 text-sm font-bold text-white shadow-sm hover:bg-blue-700 xl:px-4",
        className,
      )}
    >
      <LayoutDashboard className={big ? "size-7 short:size-5" : "size-4"} aria-hidden />
      <span className={big ? undefined : "hidden sm:inline lg:hidden xl:inline"}>{home.label}</span>
      {big ? " dashboard" : null}
    </Link>
  );
}
