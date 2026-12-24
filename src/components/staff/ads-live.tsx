import { RefreshCw } from "lucide-react";
import { db } from "@/lib/db";
import { daysAgo, todayIST } from "@/lib/staff/time";
import { cn } from "@/lib/utils";

const RESULT_TYPES = [
  { label: "Directions", categories: ["GET_DIRECTIONS", "STORE_VISIT"] },
  { label: "Calls", categories: ["PHONE_CALL_LEAD"] },
  { label: "Bookings", categories: ["BOOK_APPOINTMENT"] },
  { label: "Website contacts", categories: ["CONTACT", "SUBMIT_LEAD_FORM", "REQUEST_QUOTE", "SIGNUP"] },
] as const;

const rupees = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
const num = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 0 });

type Row = { day: string; impressions: number; clicks: number; costMicros: bigint; conversions: number };

function totals(rows: Row[]) {
  const t = rows.reduce(
    (a, r) => ({
      impressions: a.impressions + r.impressions,
      clicks: a.clicks + r.clicks,
      cost: a.cost + Number(r.costMicros) / 1e6,
      results: a.results + r.conversions,
    }),
    { impressions: 0, clicks: 0, cost: 0, results: 0 },
  );
  return { ...t, cpc: t.clicks ? t.cost / t.clicks : 0, perResult: t.results ? t.cost / t.results : 0 };
}

/** Live Google Ads numbers synced hourly into the database by the account's Ads script. */
export async function AdsLive({ className }: { className?: string }) {
  const today = todayIST();
  const from30 = todayIST(daysAgo(29));
  const [rows, convs, latest] = await Promise.all([
    db.adsDaily.findMany({ where: { day: { gte: from30 } }, orderBy: { day: "desc" } }),
    db.adsConversionDaily.groupBy({
      by: ["day", "category"],
      where: { day: { gte: from30 } },
      _sum: { allConversions: true },
    }),
    db.adsDaily.findFirst({ orderBy: { updatedAt: "desc" }, select: { updatedAt: true } }),
  ]);

  if (!latest) {
    return (
      <section className={cn("rounded-2xl border border-dashed border-line bg-white p-4", className)}>
        <h2 className="text-sm font-bold uppercase tracking-widest text-muted">Live Google Ads</h2>
        <p className="mt-2 text-sm text-muted">
          Waiting for the first sync from Google Ads. Numbers appear here within an hour of the Ads script running.
        </p>
      </section>
    );
  }

  const byDay = new Map<string, Row[]>();
  for (const r of rows) byDay.set(r.day, [...(byDay.get(r.day) ?? []), r]);
  const since = (from: string) => rows.filter((r) => r.day >= from);
  const periods = [
    { label: "Today", t: totals(since(today)), from: today },
    { label: "Last 7 days", t: totals(since(todayIST(daysAgo(6)))), from: todayIST(daysAgo(6)) },
    { label: "Last 30 days", t: totals(rows), from: from30 },
  ];

  const resultsFrom = (from: string) =>
    RESULT_TYPES.map((type) => ({
      label: type.label,
      value: convs
        .filter((c) => c.day >= from && (type.categories as readonly string[]).includes(c.category))
        .reduce((a, c) => a + (c._sum.allConversions ?? 0), 0),
    }));

  const syncedAt = latest.updatedAt.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <section className={cn("rounded-2xl border border-line bg-white p-4", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-bold uppercase tracking-widest text-muted">Live Google Ads</h2>
        <p className="inline-flex items-center gap-1 text-xs text-muted">
          <RefreshCw className="size-3" /> Synced {syncedAt} · updates hourly
        </p>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        {periods.map(({ label, t, from }) => (
          <div key={label} className="rounded-xl bg-[#F6F5F1] p-3">
            <p className="text-xs font-bold text-muted">{label}</p>
            <dl className="mt-1 grid grid-cols-3 gap-2">
              <Stat label="Spend" value={rupees(t.cost)} />
              <Stat label="Clicks" value={num(t.clicks)} />
              <Stat label="Results" value={num(t.results)} />
              <Stat label="Shown" value={num(t.impressions)} />
              <Stat label="Per click" value={t.clicks ? `₹${t.cpc.toFixed(2)}` : "—"} />
              <Stat label="Per result" value={t.results ? `₹${t.perResult.toFixed(0)}` : "—"} />
            </dl>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {resultsFrom(from).map((r) => (
                <li
                  key={r.label}
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[0.7rem] font-semibold",
                    r.value ? "bg-white text-ink" : "bg-white/60 text-muted",
                  )}
                >
                  {r.label} {num(r.value)}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[32rem] text-sm">
          <thead>
            <tr className="text-left text-xs text-muted">
              <th className="py-2 font-semibold">Day</th>
              <th className="py-2 text-right font-semibold">Spend</th>
              <th className="py-2 text-right font-semibold">Shown</th>
              <th className="py-2 text-right font-semibold">Clicks</th>
              <th className="py-2 text-right font-semibold">Results</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {[...byDay.entries()].slice(0, 14).map(([d, dayRows]) => {
              const t = totals(dayRows);
              return (
                <tr key={d}>
                  <td className="py-1.5 font-mono text-xs">{d === today ? "Today" : d}</td>
                  <td className="py-1.5 text-right font-mono">{rupees(t.cost)}</td>
                  <td className="py-1.5 text-right font-mono">{num(t.impressions)}</td>
                  <td className="py-1.5 text-right font-mono">{num(t.clicks)}</td>
                  <td className="py-1.5 text-right font-mono">{num(t.results)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[0.7rem] text-muted">{label}</dt>
      <dd className="truncate font-extrabold">{value}</dd>
    </div>
  );
}
