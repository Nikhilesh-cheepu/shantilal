import { Suspense } from "react";
import { AlertTriangle, ArrowUpRight, CheckCircle2, CircleAlert, Lightbulb } from "lucide-react";
import { AdsLive } from "@/components/staff/ads-live";
import { CopyButton } from "@/components/staff/copy-button";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { WebsiteTabs } from "@/components/staff/website-tabs";
import { site } from "@/config/site";
import { ACTIONS, ADS_SNAPSHOT, AD_COPY, KEYWORD_PLAN, NEGATIVE_KEYWORDS, REPORTS, type Priority } from "@/config/marketing";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff/session";
import { daysAgo, todayIST } from "@/lib/staff/time";
import { cn } from "@/lib/utils";

export const metadata = { title: "Google & growth" };

const PRIORITY_STYLE: Record<Priority, string> = {
  "Do now": "bg-rose-100 text-rose-800",
  "This week": "bg-amber-100 text-amber-800",
  "This month": "bg-sky-100 text-sky-800",
};

const card = "rounded-2xl border border-line bg-white p-4";
const heading = "text-sm font-bold uppercase tracking-widest text-muted";

async function Growth() {
  const me = await requireStaff(["RECEPTION"]);
  const since = todayIST(daysAgo(6));
  const [bySource, waiting, adsLeads] = await Promise.all([
    db.siteEvent.groupBy({ by: ["source"], where: { day: { gte: since } }, _count: true }),
    db.lead.count({ where: { status: "NEW", createdAt: { lt: daysAgo(2 / 24) } } }),
    db.lead.groupBy({ by: ["status"], where: { source: "google_ads", createdAt: { gte: daysAgo(29) } }, _count: true }),
  ]);

  const fromAds = bySource.find((s) => s.source === "google_ads")?._count ?? 0;
  const allTaps = bySource.reduce((a, s) => a + s._count, 0);
  const adsLeadTotal = adsLeads.reduce((a, s) => a + s._count, 0);
  const adsBooked = adsLeads.find((s) => s.status === "BOOKED")?._count ?? 0;

  const live = [
    fromAds
      ? { ok: true, text: `${fromAds} website ${fromAds === 1 ? "action" : "actions"} came from Google Ads in the last 7 days.` }
      : {
          ok: false,
          text: "No website calls, WhatsApp taps or bookings from Google Ads in the last 7 days — do the \"Do now\" steps below so ads send patients to the website.",
        },
    allTaps
      ? { ok: true, text: `${allTaps} patient actions on the website in the last 7 days (all sources).` }
      : { ok: false, text: "No patient actions on the website in the last 7 days." },
    waiting
      ? { ok: false, text: `${waiting} appointment ${waiting === 1 ? "request has" : "requests have"} waited over 2 hours for a call back — slow call-backs waste ad money.` }
      : { ok: true, text: "Every appointment request has been called back within 2 hours." },
    adsLeadTotal
      ? { ok: adsBooked > 0, text: `${adsBooked} of ${adsLeadTotal} Google Ads appointment requests were booked in the last 30 days.` }
      : null,
  ].filter((x): x is { ok: boolean; text: string } => x !== null);

  const negatives = NEGATIVE_KEYWORDS.flatMap((g) => g.words);
  const allKeywords = KEYWORD_PLAN.flatMap((g) => g.keywords);

  return (
    <StaffShell staff={me} title="Website & Google Ads" subtitle="Reports, research and what to fix next" active="/staff/website">
      <WebsiteTabs active="/staff/website/growth" />

      <AdsLive className="mb-6" />

      <div className="mb-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section className={cn(card, "min-w-0")}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className={heading}>Google Ads review (snapshot)</h2>
            <p className="text-xs text-muted">
              {ADS_SNAPSHOT.campaign} · since {ADS_SNAPSHOT.startedOn} · reviewed {ADS_SNAPSHOT.reviewedOn}
            </p>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {ADS_SNAPSHOT.metrics.map((m) => (
              <div key={m.label} className="rounded-xl bg-[#F6F5F1] p-3">
                <dt className="text-xs text-muted">{m.label}</dt>
                <dd className="text-xl font-extrabold">{m.value}</dd>
                {"hint" in m ? <dd className="text-xs text-muted">{m.hint}</dd> : null}
              </div>
            ))}
          </dl>

          <h3 className="mt-5 text-sm font-bold">What the 166 results really are</h3>
          <ul className="mt-2 divide-y divide-line text-sm">
            {ADS_SNAPSHOT.results.map((r) => (
              <li key={r.label} className="flex items-center justify-between gap-3 py-2">
                <span className="min-w-0">
                  {r.label}
                  {"note" in r ? <span className="block text-xs text-muted">{r.note}</span> : null}
                </span>
                <span className={cn("font-mono font-bold", r.value ? "" : "text-amber-700")}>{r.value}</span>
              </li>
            ))}
          </ul>

          <h3 className="mt-5 text-sm font-bold">Campaign health</h3>
          <ul className="mt-2 space-y-1.5 text-sm">
            {ADS_SNAPSHOT.status.map((s) => (
              <li key={s} className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
                {s}
              </li>
            ))}
          </ul>

          <h3 className="mt-5 text-sm font-bold">Top searches that triggered your ads</h3>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[30rem] text-sm">
              <thead>
                <tr className="text-left text-xs text-muted">
                  <th className="py-2 font-semibold">Search</th>
                  <th className="py-2 text-right font-semibold">Clicks</th>
                  <th className="py-2 text-right font-semibold">Cost</th>
                  <th className="py-2 text-right font-semibold">Results</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {ADS_SNAPSHOT.topSearches.map((t) => (
                  <tr key={t.term}>
                    <td className="py-2">
                      {t.term}
                      {"waste" in t ? (
                        <span className="ml-2 rounded-full bg-rose-100 px-2 py-0.5 text-[0.65rem] font-bold text-rose-800">
                          Block
                        </span>
                      ) : null}
                    </td>
                    <td className="py-2 text-right font-mono">{t.clicks}</td>
                    <td className="py-2 text-right font-mono">₹{t.cost.toFixed(0)}</td>
                    <td className="py-2 text-right font-mono">{t.results}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="mt-3 grid gap-2 sm:grid-cols-3">
            {ADS_SNAPSHOT.searchSpend.map((s) => (
              <li key={s.label} className="rounded-xl bg-[#F6F5F1] p-3 text-sm">
                <p className="text-xs text-muted">{s.label}</p>
                <p className="font-extrabold">{s.value}</p>
                {"hint" in s ? <p className="text-xs text-muted">{s.hint}</p> : null}
              </li>
            ))}
          </ul>
        </section>

        <aside className="space-y-4">
          <section className={card}>
            <h2 className={heading}>Live from the website</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {live.map((l) => (
                <li key={l.text} className="flex items-start gap-2">
                  {l.ok ? (
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                  ) : (
                    <CircleAlert className="mt-0.5 size-4 shrink-0 text-amber-600" />
                  )}
                  <span>{l.text}</span>
                </li>
              ))}
            </ul>
          </section>
          {REPORTS.map((group) => (
            <section key={group.title} className={card}>
              <h2 className={heading}>{group.title}</h2>
              <ul className="mt-2 divide-y divide-line">
                {group.links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-12 items-center justify-between gap-2 py-1.5 hover:text-dept"
                    >
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">{l.label}</span>
                        <span className="block text-xs text-muted">{l.hint}</span>
                      </span>
                      <ArrowUpRight className="size-4 shrink-0 text-muted" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </aside>
      </div>

      <section className="mb-8">
        <h2 className={cn(heading, "mb-2")}>What to fix, in order</h2>
        <ol className="grid gap-3 md:grid-cols-2">
          {ACTIONS.map((a, i) => (
            <li key={a.title} className={cn(card, "min-w-0")}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="grid size-6 place-items-center rounded-full bg-ink text-xs font-bold text-white">{i + 1}</span>
                <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", PRIORITY_STYLE[a.priority])}>
                  {a.priority}
                </span>
              </div>
              <h3 className="mt-2 font-bold">{a.title}</h3>
              <p className="mt-1 text-sm text-muted">{a.why}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {a.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              {a.href ? (
                <a
                  href={a.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-dept pointer-coarse:min-h-11"
                >
                  Open in Google <ArrowUpRight className="size-4" />
                </a>
              ) : null}
            </li>
          ))}
        </ol>
      </section>

      <section className="mb-8">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className={heading}>Keyword research — search themes to target</h2>
          <CopyButton text={allKeywords.join("\n")} label="Copy all keywords" />
        </div>
        <p className="mb-3 text-sm text-muted">
          Grouped by service, each with the website page it should land on. Add them as search themes in the asset group,
          and check monthly searches in{" "}
          <a
            href="https://ads.google.com/aw/keywordplanner/home?ocid=8722461038"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-dept underline"
          >
            Keyword Planner
          </a>{" "}
          before raising budget.
        </p>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {KEYWORD_PLAN.map((g) => (
            <article key={g.group} className={cn(card, "min-w-0")}>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold">{g.group}</h3>
                <CopyButton text={g.keywords.join("\n")} />
              </div>
              <a
                href={`${site.url}${g.page}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-dept hover:underline"
              >
                {g.page === "/" ? "Home page" : g.page}
              </a>
              <p className="mt-1 text-xs text-muted">{g.why}</p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {g.keywords.map((k) => (
                  <li key={k} className="rounded-full bg-[#F6F5F1] px-2.5 py-1 text-xs">
                    {k}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={cn(card, "min-w-0")}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className={heading}>Negative keywords</h2>
            <CopyButton text={negatives.join("\n")} label="Copy list" />
          </div>
          <p className="mt-1 text-sm text-muted">Searches containing these words will no longer show your ads.</p>
          {NEGATIVE_KEYWORDS.map((g) => (
            <div key={g.label} className="mt-3">
              <h3 className="text-xs font-bold text-muted">{g.label}</h3>
              <ul className="mt-1 flex flex-wrap gap-1.5">
                {g.words.map((w) => (
                  <li key={w} className="rounded-full bg-rose-50 px-2.5 py-1 text-xs text-rose-900">
                    {w}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section className={cn(card, "min-w-0")}>
          <h2 className={heading}>Assets to add</h2>
          <p className="mt-1 flex items-start gap-1.5 text-sm text-muted">
            <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-500" />
            Written to Google&apos;s healthcare rules — no prices, phone numbers or promises of a cure.
          </p>
          <CopyBlock title="Headlines (max 30 characters)" lines={AD_COPY.headlines} />
          <CopyBlock title="Descriptions (max 90 characters)" lines={AD_COPY.descriptions} />
          <div className="mt-4">
            <h3 className="text-xs font-bold text-muted">Sitelinks</h3>
            <ul className="mt-1 divide-y divide-line text-sm">
              {AD_COPY.sitelinks.map((s) => (
                <li key={s.text} className="flex items-center justify-between gap-2 py-1.5">
                  <span className="font-semibold">{s.text}</span>
                  <span className="truncate font-mono text-xs text-muted">
                    {site.url}
                    {s.page}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </StaffShell>
  );
}

function CopyBlock({ title, lines }: { title: string; lines: readonly string[] }) {
  return (
    <div className="mt-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-bold text-muted">{title}</h3>
        <CopyButton text={lines.join("\n")} />
      </div>
      <ul className="mt-1 divide-y divide-line text-sm">
        {lines.map((l) => (
          <li key={l} className="flex items-center justify-between gap-2 py-1.5">
            <span>{l}</span>
            <span className="font-mono text-xs text-muted">{l.length}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<StaffLoading />}>
      <Growth />
    </Suspense>
  );
}
