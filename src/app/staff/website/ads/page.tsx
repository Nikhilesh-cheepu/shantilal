import { Suspense } from "react";
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Info, RefreshCw, Wrench } from "lucide-react";
import { BarLineChart, BarList, Funnel, StackedBars, type Series } from "@/components/staff/charts";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { WebsiteTabs } from "@/components/staff/website-tabs";
import { ADS_SNAPSHOT } from "@/config/marketing";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff/session";
import { daysAgo, todayIST } from "@/lib/staff/time";
import { cn } from "@/lib/utils";

export const metadata = { title: "Google Ads report" };

const card = "rounded-2xl border border-line bg-white p-4";
const heading = "text-sm font-bold uppercase tracking-widest text-muted";
const rupees = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
const num = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 0 });

const RESULT_SERIES: (Series & { match: (category: string, action: string) => boolean })[] = [
  { label: "Directions", color: "#2563eb", match: (c) => c === "GET_DIRECTIONS" || c === "STORE_VISIT" },
  { label: "Calls", color: "#10b981", match: (c, a) => c === "PHONE_CALL_LEAD" || /call/i.test(a) },
  {
    label: "Bookings & WhatsApp",
    color: "#f59e0b",
    match: (c) => ["BOOK_APPOINTMENT", "SUBMIT_LEAD_FORM", "CONTACT", "REQUEST_QUOTE", "SIGNUP"].includes(c),
  },
  { label: "Menu & website views", color: "#a78bfa", match: (c) => c === "PAGE_VIEW" || c === "BEGIN_CHECKOUT" },
];
const ENGAGEMENT = "ENGAGEMENT";

function dayRange(from: string, to: string) {
  const out: string[] = [];
  for (let d = new Date(`${from}T00:00:00Z`); d.toISOString().slice(0, 10) <= to; d.setUTCDate(d.getUTCDate() + 1)) {
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

async function AdsReport() {
  const me = await requireStaff(["RECEPTION"]);
  const today = todayIST();
  const from60 = todayIST(daysAgo(59));
  const [rows, convs, latest] = await Promise.all([
    db.adsDaily.findMany({ where: { day: { gte: from60 } } }),
    db.adsConversionDaily.groupBy({
      by: ["day", "category", "action"],
      where: { day: { gte: from60 } },
      _sum: { allConversions: true },
    }),
    db.adsDaily.findFirst({ orderBy: { updatedAt: "desc" }, select: { updatedAt: true } }),
  ]);

  const first = rows.map((r) => r.day).sort()[0];
  const days = first ? dayRange(first < todayIST(daysAgo(29)) ? todayIST(daysAgo(29)) : first, today) : [];
  const perDay = (day: string) => {
    const r = rows.filter((x) => x.day === day);
    return {
      impressions: r.reduce((a, x) => a + x.impressions, 0),
      clicks: r.reduce((a, x) => a + x.clicks, 0),
      cost: r.reduce((a, x) => a + Number(x.costMicros) / 1e6, 0),
      results: r.reduce((a, x) => a + x.conversions, 0),
    };
  };
  const daily = days.map(perDay);
  const sum = (list: typeof daily) =>
    list.reduce(
      (a, d) => ({
        impressions: a.impressions + d.impressions,
        clicks: a.clicks + d.clicks,
        cost: a.cost + d.cost,
        results: a.results + d.results,
      }),
      { impressions: 0, clicks: 0, cost: 0, results: 0 },
    );
  const all = sum(daily);
  const last7 = sum(daily.slice(-7));
  const prev7 = sum(daily.slice(-14, -7));

  const stacked = days.map((d) =>
    RESULT_SERIES.map((s) =>
      convs
        .filter((c) => c.day === d && c.category !== ENGAGEMENT && s.match(c.category, c.action))
        .reduce((a, c) => a + (c._sum.allConversions ?? 0), 0),
    ),
  );
  const byAction = new Map<string, { value: number; category: string }>();
  for (const c of convs) {
    if (!days.includes(c.day)) continue;
    const cur = byAction.get(c.action) ?? { value: 0, category: c.category };
    cur.value += c._sum.allConversions ?? 0;
    byAction.set(c.action, cur);
  }
  const actionList = [...byAction.entries()]
    .map(([action, v]) => ({
      label: action.replace(/^Local actions - /, ""),
      value: v.value,
      note: v.category === ENGAGEMENT ? "map taps, not patients" : undefined,
      tone: v.category === ENGAGEMENT ? ("bad" as const) : undefined,
    }))
    .sort((a, b) => b.value - a.value);
  const realResults = stacked.flat().reduce((a, b) => a + b, 0);
  const engagements = actionList.filter((a) => a.tone === "bad").reduce((a, b) => a + b.value, 0);

  const kpis = [
    { label: "Spent", value: rupees(all.cost), now: last7.cost, before: prev7.cost, goodUp: null },
    { label: "Shown", value: num(all.impressions), now: last7.impressions, before: prev7.impressions, goodUp: true },
    { label: "Clicks", value: num(all.clicks), now: last7.clicks, before: prev7.clicks, goodUp: true },
    {
      label: "Click rate",
      value: all.impressions ? `${((all.clicks / all.impressions) * 100).toFixed(2)}%` : "—",
      now: last7.impressions ? last7.clicks / last7.impressions : 0,
      before: prev7.impressions ? prev7.clicks / prev7.impressions : 0,
      goodUp: true,
    },
    {
      label: "Cost per click",
      value: all.clicks ? `₹${(all.cost / all.clicks).toFixed(2)}` : "—",
      now: last7.clicks ? last7.cost / last7.clicks : 0,
      before: prev7.clicks ? prev7.cost / prev7.clicks : 0,
      goodUp: false,
    },
    { label: "Results", value: num(all.results), now: last7.results, before: prev7.results, goodUp: true },
    {
      label: "Cost per result",
      value: all.results ? `₹${(all.cost / all.results).toFixed(0)}` : "—",
      now: last7.results ? last7.cost / last7.results : 0,
      before: prev7.results ? prev7.cost / prev7.results : 0,
      goodUp: false,
    },
  ];

  const searchTotal = ADS_SNAPSHOT.topSearches.reduce((a, t) => a + t.cost, 0);
  const searchWaste = ADS_SNAPSHOT.topSearches.filter((t) => "waste" in t).reduce((a, t) => a + t.cost, 0);
  const syncedAt = latest?.updatedAt.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <StaffShell staff={me} title="Website & Google Ads" subtitle="Google Ads report — updated every hour" active="/staff/website">
      <WebsiteTabs active="/staff/website/ads" />

      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-emerald-100 px-2.5 py-1 font-bold text-emerald-800">● Enabled</span>
        <span className="rounded-full bg-amber-100 px-2.5 py-1 font-bold text-amber-800">Eligible (Limited)</span>
        <span className="rounded-full bg-white px-2.5 py-1 font-semibold ring-1 ring-line">{ADS_SNAPSHOT.campaign}</span>
        <span className="rounded-full bg-white px-2.5 py-1 font-semibold ring-1 ring-line">Budget ₹{ADS_SNAPSHOT.budgetPerDay}/day</span>
        <span className="rounded-full bg-white px-2.5 py-1 font-semibold ring-1 ring-line">
          Optimization score {ADS_SNAPSHOT.optimizationScore}
        </span>
        {syncedAt ? (
          <span className="ml-auto inline-flex items-center gap-1 text-muted">
            <RefreshCw className="size-3" /> Synced {syncedAt}
          </span>
        ) : null}
      </div>

      {!days.length ? (
        <p className={cn(card, "border-dashed text-sm text-muted")}>
          Waiting for the first sync from Google Ads. Numbers appear here within an hour of the Ads script running.
        </p>
      ) : (
        <>
          <dl className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
            {kpis.map((k) => {
              const change = days.length >= 14 && k.before ? (k.now - k.before) / k.before : null;
              const good = change === null || k.goodUp === null ? null : change >= 0 === k.goodUp;
              return (
                <div key={k.label} className={card}>
                  <dt className="text-xs font-semibold text-muted">{k.label}</dt>
                  <dd className="mt-0.5 text-2xl font-extrabold tracking-tight">{k.value}</dd>
                  {change !== null ? (
                    <dd
                      className={cn(
                        "mt-1 inline-flex items-center gap-0.5 text-xs font-bold",
                        good === null ? "text-muted" : good ? "text-emerald-700" : "text-rose-700",
                      )}
                      title="Last 7 days compared with the 7 days before"
                    >
                      {change >= 0 ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
                      {Math.abs(change * 100).toFixed(0)}% vs prev. week
                    </dd>
                  ) : (
                    <dd className="mt-1 text-xs text-muted">since {ADS_SNAPSHOT.startedOn}</dd>
                  )}
                </div>
              );
            })}
          </dl>

          <div className="mb-6 grid gap-6 lg:grid-cols-2">
            <section className={cn(card, "min-w-0")}>
              <h2 className={heading}>Spend & clicks per day</h2>
              <div className="mt-3">
                <BarLineChart
                  days={days}
                  bars={daily.map((d) => d.cost)}
                  line={daily.map((d) => d.clicks)}
                  barLabel="Spend (₹)"
                  lineLabel="Clicks"
                  barFormat={(n) => `₹${Math.round(n)}`}
                />
              </div>
            </section>
            <section className={cn(card, "min-w-0")}>
              <h2 className={heading}>Results per day, by type</h2>
              <div className="mt-3">
                <StackedBars days={days} series={RESULT_SERIES} values={stacked} />
              </div>
              <p className="mt-2 text-xs text-muted">
                Excludes {num(engagements)} “other engagements” on Google Maps (photo views, map taps), which aren&apos;t patients.
              </p>
            </section>
          </div>

          <div className="mb-6 grid gap-6 lg:grid-cols-3">
            <section className={cn(card, "min-w-0")}>
              <h2 className={heading}>From seen to patient action</h2>
              <div className="mt-4">
                <Funnel
                  steps={[
                    { label: "Saw the ad", value: all.impressions },
                    { label: "Clicked", value: all.clicks },
                    { label: "Took an action", value: realResults },
                  ]}
                />
              </div>
              <p className="mt-3 text-xs text-muted">Actions = directions, calls, bookings, WhatsApp, menu and website views.</p>
            </section>
            <section className={cn(card, "min-w-0")}>
              <h2 className={heading}>What the results are</h2>
              <div className="mt-4">
                <BarList items={actionList} />
              </div>
            </section>
            <section className={cn(card, "min-w-0")}>
              <h2 className={heading}>Campaign health</h2>
              <ul className="mt-3 space-y-3">
                {ADS_SNAPSHOT.diagnostics.map((d) => (
                  <li key={d.title} className="flex gap-2.5 text-sm">
                    {d.level === "fix" ? (
                      <Wrench className="mt-0.5 size-4 shrink-0 text-rose-600" />
                    ) : d.level === "optional" ? (
                      <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
                    ) : (
                      <Info className="mt-0.5 size-4 shrink-0 text-sky-600" />
                    )}
                    <span>
                      <b>{d.title}</b>
                      <span className="block text-xs text-muted">{d.detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}

      <div className="mb-6 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className={cn(card, "min-w-0")}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className={heading}>Top searches that showed your ad</h2>
            <span className="text-xs text-muted">From the Google Ads search-terms export · {ADS_SNAPSHOT.reviewedOn}</span>
          </div>
          <div className="mt-4">
            <BarList
              format={(n) => `₹${n.toFixed(0)}`}
              items={ADS_SNAPSHOT.topSearches.map((t) => ({
                label: t.term,
                value: t.cost,
                note: `${t.clicks} clicks · ${t.results} results${"waste" in t ? " · block this" : ""}`,
                tone: "waste" in t ? ("bad" as const) : ("good" as const),
              }))}
            />
          </div>
          <p className="mt-3 text-xs text-muted">
            Red = not a patient search (other hospitals, coffee shops): {rupees(searchWaste)} of {rupees(searchTotal)} on these
            searches. Block them with the negative keywords on the Growth plan tab.
          </p>
        </section>
        <section className={cn(card, "min-w-0")}>
          <h2 className={heading}>Where search money went</h2>
          <ul className="mt-3 space-y-3">
            {ADS_SNAPSHOT.searchSpend.map((s) => (
              <li key={s.label} className="rounded-xl bg-[#F6F5F1] p-3">
                <p className="text-xs text-muted">{s.label}</p>
                <p className="text-xl font-extrabold">{s.value}</p>
                {"hint" in s ? <p className="text-xs text-muted">{s.hint}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      </div>

      {days.length ? (
        <details className={cn(card, "mb-8")}>
          <summary className="cursor-pointer text-sm font-bold">Day-by-day numbers</summary>
          <div className="mt-3 overflow-x-auto">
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
                {days
                  .map((d, i) => ({ d, t: daily[i] }))
                  .reverse()
                  .map(({ d, t }) => (
                    <tr key={d}>
                      <td className="py-1.5 font-mono text-xs">{d === today ? "Today (so far)" : d}</td>
                      <td className="py-1.5 text-right font-mono">{rupees(t.cost)}</td>
                      <td className="py-1.5 text-right font-mono">{num(t.impressions)}</td>
                      <td className="py-1.5 text-right font-mono">{num(t.clicks)}</td>
                      <td className="py-1.5 text-right font-mono">{num(t.results)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </details>
      ) : null}
    </StaffShell>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<StaffLoading />}>
      <AdsReport />
    </Suspense>
  );
}
