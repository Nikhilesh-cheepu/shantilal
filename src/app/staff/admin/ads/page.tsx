import Link from "next/link";
import { Suspense } from "react";
import { AdsReport } from "@/components/staff/ads-report";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { requireStaff } from "@/lib/staff/session";

export const metadata = { title: "Google Ads report" };

async function AdminAds() {
  const me = await requireStaff(["ADMIN"]);
  return (
    <StaffShell
      staff={me}
      title="Google Ads report"
      subtitle="Live from Google Ads — updated every hour"
      active="/staff/admin"
      actions={
        <Link
          href="/staff/website/growth"
          className="inline-flex min-h-11 items-center rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-bold"
        >
          What to fix (Growth plan)
        </Link>
      }
    >
      <AdsReport />
    </StaffShell>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<StaffLoading />}>
      <AdminAds />
    </Suspense>
  );
}
