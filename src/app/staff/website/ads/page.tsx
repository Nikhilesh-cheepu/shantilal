import { Suspense } from "react";
import { AdsReport } from "@/components/staff/ads-report";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { WebsiteTabs } from "@/components/staff/website-tabs";
import { requireStaff } from "@/lib/staff/session";

export const metadata = { title: "Google Ads report" };

async function WebsiteAds() {
  const me = await requireStaff(["RECEPTION"]);
  return (
    <StaffShell staff={me} title="Website & Google Ads" subtitle="Google Ads report — updated every hour" active="/staff/website">
      <WebsiteTabs active="/staff/website/ads" />
      <AdsReport />
    </StaffShell>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<StaffLoading />}>
      <WebsiteAds />
    </Suspense>
  );
}
