import Link from "next/link";
import { Suspense } from "react";
import { FileDown } from "lucide-react";
import { ReportBody } from "@/components/staff/report-body";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff/session";
import { formatDateTime } from "@/lib/staff/time";

export const metadata = { title: "Updates & reports" };

async function Reports() {
  const me = await requireStaff(["ADMIN"]);
  const reports = await db.adminReport.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <StaffShell staff={me} title="Updates & reports" subtitle="Every change made to the website and hospital system" active="/staff/admin">
      {reports.length ? (
        <ol className="space-y-4">
          {reports.map((r, i) => (
            <li key={r.id}>
              <details open={i === 0} className="group rounded-2xl border border-line bg-white">
                <summary className="flex cursor-pointer list-none flex-wrap items-start justify-between gap-3 p-4">
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-xs font-bold uppercase tracking-wider text-muted">
                      {formatDateTime(r.createdAt)}
                      {i === 0 ? <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-800">Latest</span> : null}
                    </span>
                    <span className="mt-1 block font-bold">{r.title}</span>
                    <span className="block text-sm text-muted">{r.summary}</span>
                  </span>
                  <span className="text-sm font-semibold text-muted group-open:hidden">Open ▾</span>
                </summary>
                <div className="border-t border-line p-4">
                  <ReportBody body={r.body} />
                  <Link
                    href={`/staff/print/report/${r.id}`}
                    className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-obsidian px-4 text-sm font-semibold text-white"
                  >
                    <FileDown className="size-4" /> Download PDF
                  </Link>
                </div>
              </details>
            </li>
          ))}
        </ol>
      ) : (
        <p className="rounded-2xl border border-dashed border-line bg-white p-10 text-center text-muted">No reports yet.</p>
      )}
    </StaffShell>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<StaffLoading />}>
      <Reports />
    </Suspense>
  );
}
