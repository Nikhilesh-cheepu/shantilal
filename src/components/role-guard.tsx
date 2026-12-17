import { Suspense, type ReactNode } from "react";
import { requireRole } from "@/lib/auth";
import type { Role } from "@/lib/roles";

async function Guard({ allowed, children }: { allowed: Role | Role[]; children: ReactNode }) {
  await requireRole(allowed);
  return <>{children}</>;
}

export function RoleGuard({ allowed, children }: { allowed: Role | Role[]; children: ReactNode }) {
  return (
    <Suspense fallback={<p className="p-6">Loading…</p>}>
      <Guard allowed={allowed}>{children}</Guard>
    </Suspense>
  );
}
