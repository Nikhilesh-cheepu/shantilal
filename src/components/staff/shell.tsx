import Link from "next/link";
import { LayoutGrid, LogOut, Sparkles } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { logout } from "@/app/staff/_actions/auth";
import { StaffHintCookie } from "@/components/staff/staff-hint";
import { DEPT, avatarGradient, deptForPath, initials, openAccess } from "@/lib/staff/departments";
import type { SessionStaff } from "@/lib/staff/session";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/staff/reception", label: "Reception", roles: ["RECEPTION"] },
  { href: "/staff/doctor", label: "Doctor", roles: ["DOCTOR"] },
  { href: "/staff/billing", label: "Billing", roles: ["RECEPTION"] },
  { href: "/staff/pharmacy", label: "Pharmacy", roles: ["PHARMACY"] },
  { href: "/staff/lab", label: "Lab", roles: ["LAB", "DOCTOR"] },
  { href: "/staff/ipd", label: "Wards", roles: ["NURSE", "DOCTOR", "RECEPTION"] },
  { href: "/staff/admin/stock", label: "Stock", roles: ["PHARMACY"] },
  { href: "/staff/website", label: "Website", roles: ["RECEPTION"] },
  { href: "/staff/admin", label: "Admin", roles: [] as string[] },
];

export function StaffShell({
  staff,
  title,
  subtitle,
  active,
  children,
  actions,
}: {
  staff: SessionStaff;
  title: string;
  subtitle?: ReactNode;
  active: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  const open = openAccess();
  const links = NAV.filter(
    (n) => open || staff.role === "ADMIN" || n.roles.includes(staff.role),
  );
  const dept = DEPT[deptForPath(active)];
  const theme = { "--dept": dept.color, "--dept-deep": dept.deep } as CSSProperties;
  return (
    <div className="min-h-dvh bg-[#F6F5F1] text-ink" style={theme}>
      <StaffHintCookie role={staff.role} />
      <header className="pt-safe sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur short:static">
        <div className={cn("h-1 bg-gradient-to-r", dept.gradient)} />
        <div className="px-safe mx-auto flex h-14 max-w-6xl items-center gap-2 sm:gap-3 2xl:max-w-7xl short:h-12">
          <Link
            href="/staff"
            className="flex shrink-0 items-center justify-center gap-2 font-extrabold tracking-tight pointer-coarse:min-h-11 pointer-coarse:min-w-11"
          >
            <span
              className={cn(
                "grid size-8 place-items-center rounded-lg bg-gradient-to-br text-xs text-white shadow-sm",
                dept.gradient,
              )}
            >
              SH
            </span>
            <span className="hidden lg:inline">Shantilal</span>
          </Link>
          {links.length > 1 ? (
            <nav className="no-scrollbar -my-2 flex min-w-0 gap-1 overflow-x-auto py-2">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className={cn(
                    "flex shrink-0 items-center whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold pointer-coarse:min-h-11",
                    active === l.href
                      ? "bg-dept text-white shadow-sm"
                      : "text-muted hover:bg-ink/5",
                  )}
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          ) : null}
          <div className="ml-auto flex shrink-0 items-center gap-2">
            {open ? (
              <span className="hidden items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[0.7rem] font-bold text-amber-800 sm:inline-flex">
                <Sparkles className="size-3" /> Test mode
              </span>
            ) : null}
            <span className="hidden max-w-40 items-center gap-2 text-xs leading-tight md:flex">
              <span
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-br text-[0.65rem] font-extrabold text-white",
                  avatarGradient(staff.name),
                )}
              >
                {initials(staff.name)}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-bold">{staff.name}</span>
                <span className="capitalize text-muted">{staff.role.toLowerCase()}</span>
              </span>
            </span>
            <Link
              href="/staff"
              aria-label="Switch counter"
              title="Switch counter"
              className="grid size-10 place-items-center rounded-lg border border-line text-muted hover:text-ink pointer-coarse:size-11"
            >
              <LayoutGrid className="size-4" />
            </Link>
            <form action={logout}>
              <button
                className="grid size-10 place-items-center rounded-lg border border-line text-muted hover:text-ink pointer-coarse:size-11"
                aria-label="Log out"
                title="Log out"
              >
                <LogOut className="size-4" />
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="px-safe mx-auto max-w-6xl pb-[calc(7rem+env(safe-area-inset-bottom,0px))] pt-5 2xl:max-w-7xl short:pt-3">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 short:mb-3">
          <div className="min-w-0">
            {subtitle ? (
              <p className="text-sm font-semibold text-dept">{subtitle}</p>
            ) : null}
            <h1 className="min-w-0 break-words text-xl font-extrabold tracking-tight sm:text-2xl">
              {title}
            </h1>
          </div>
          {actions}
        </div>
        {children}
      </main>
    </div>
  );
}

export function StaffLoading() {
  return (
    <div className="grid min-h-dvh place-items-center bg-[#F6F5F1] text-sm text-muted">
      Loading…
    </div>
  );
}
