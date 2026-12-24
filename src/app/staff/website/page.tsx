import Link from "next/link";
import { Suspense } from "react";
import { CalendarCheck, CheckCircle2, CircleAlert, ExternalLink, MessageCircle, Navigation, Phone } from "lucide-react";
import { AutoRefresh } from "@/components/staff/auto-refresh";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { SubmitButton } from "@/components/staff/submit-button";
import { WebsiteTabs } from "@/components/staff/website-tabs";
import { site } from "@/config/site";
import type { LeadStatus, SiteAction } from "@/generated/prisma/enums";
import { GADS_ID, GA_ID } from "@/lib/analytics";
import { SOURCE_LABEL } from "@/lib/attribution";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff/session";
import { daysAgo, formatDateTime, todayIST } from "@/lib/staff/time";
import { cn } from "@/lib/utils";
import { setLeadStatus } from "../_actions/website";

export const metadata = { title: "Website" };

const RANGES = [7, 30, 90] as const;

const ACTIONS: { key: SiteAction; label: string; Icon: typeof Phone; color: string }[] = [
  { key: "APPOINTMENT", label: "Appointment requests", Icon: CalendarCheck, color: "bg-indigo-500" },
  { key: "CALL", label: "Call button taps", Icon: Phone, color: "bg-sky-500" },
  { key: "WHATSAPP", label: "WhatsApp taps", Icon: MessageCircle, color: "bg-emerald-500" },
  { key: "DIRECTIONS", label: "Directions taps", Icon: Navigation, color: "bg-amber-500" },
];

const STATUS: Record<LeadStatus, { label: string; style: string }> = {
  NEW: { label: "New — call back", style: "bg-indigo-100 text-indigo-800" },
  CALLED: { label: "Called", style: "bg-sky-100 text-sky-800" },
  BOOKED: { label: "Booked", style: "bg-emerald-100 text-emerald-800" },
  NO_ANSWER: { label: "No answer", style: "bg-amber-100 text-amber-800" },
  SPAM: { label: "Spam", style: "bg-zinc-200 text-zinc-700" },
};

const FILTERS = [
  { key: "open", label: "To call", statuses: ["NEW", "NO_ANSWER"] },
  { key: "all", label: "All", statuses: null },
  { key: "booked", label: "Booked", statuses: ["BOOKED"] },
] as const;

const sourceLabel = (s: string) => SOURCE_LABEL[s] ?? s;

type Props = { searchParams: Promise<{ days?: string; show?: string }> };

async function Website({ searchParams }: Props) {
  const me = await requireStaff(["RECEPTION"]);
  const params = await searchParams;
  const days = RANGES.find((r) => String(r) === params.days) ?? 30;
  const filter = FILTERS.find((f) => f.key === params.show) ?? FILTERS[0];
  const sinceDay = todayIST(daysAgo(days - 1));

  const [byAction, byDay, leads, toCall] = await Promise.all([
    db.siteEvent.groupBy({ by: ["action", "source"], where: { day: { gte: sinceDay } }, _count: true }),
    db.siteEvent.groupBy({ by: ["day"], where: { day: { gte: sinceDay } }, _count: true }),
    db.lead.findMany({
      where: filter.statuses ? { status: { in: [...filter.statuses] } } : {},
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    db.lead.count({ where: { status: { in: ["NEW", "NO_ANSWER"] } } }),
  ]);

  const total = (action: SiteAction, source?: string) =>
    byAction.filter((r) => r.action === action && (!source || r.source === source)).reduce((a, r) => a + r._count, 0);

  const sources = [...new Set(byAction.map((r) => r.source))]
    .map((source) => ({
      source,
      counts: ACTIONS.map((a) => total(a.key, source)),
    }))
    .map((s) => ({ ...s, sum: s.counts.reduce((a, b) => a + b, 0) }))
    .sort((a, b) => b.sum - a.sum);

  const dayList = Array.from({ length: days }, (_, i) => todayIST(daysAgo(days - 1 - i)));
  const perDay = new Map(byDay.map((d) => [d.day, d._count]));
  const peak = Math.max(1, ...perDay.values());
  const allActions = ACTIONS.reduce((a, x) => a + total(x.key), 0);

  return (
    <StaffShell
      staff={me}
      title="Website & Google Ads"
      subtitle={toCall ? `${toCall} ${toCall === 1 ? "person" : "people"} waiting for a call back` : "All requests handled"}
      active="/staff/website"
      actions={
        <div className="flex gap-1 rounded-xl border border-line bg-white p-1">
          {RANGES.map((r) => (
            <Link
              key={r}
              href={`/staff/website?days=${r}&show=${filter.key}`}
              className={cn(
                "flex min-h-9 items-center rounded-lg px-3 text-sm font-semibold pointer-coarse:min-h-11",
                r === days ? "bg-dept text-white" : "text-muted hover:bg-ink/5",
              )}
            >
              {r} days
            </Link>
          ))}
        </div>
      }
    >
      <AutoRefresh seconds={30} />
      <WebsiteTabs active="/staff/website" />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {ACTIONS.map(({ key, label, Icon, color }) => {
          const n = total(key);
          const ads = total(key, "google_ads");
          return (
            <div key={key} className="rounded-2xl border border-line bg-white p-4">
              <span className={cn("grid size-9 place-items-center rounded-xl text-white", color)}>
                <Icon className="size-4" />
              </span>
              <p className="mt-3 text-3xl font-extrabold">{n}</p>
              <p className="text-sm text-muted">{label}</p>
              <p className="mt-1 text-xs font-semibold text-dept">{ads} from Google Ads</p>
            </div>
          );
        })}
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="min-w-0 rounded-2xl border border-line bg-white p-4">
          <h2 className="text-sm font-bold uppercase tracking-widest text-muted">Patient actions per day</h2>
          {allActions ? (
            <div className="mt-4 flex h-40 items-end gap-[2px]" role="img" aria-label={`Daily website actions over the last ${days} days`}>
              {dayList.map((d) => {
                const n = perDay.get(d) ?? 0;
                return (
                  <div
                    key={d}
                    title={`${d}: ${n}`}
                    className={cn("min-w-0 flex-1 rounded-t", n ? "bg-dept" : "bg-line")}
                    style={{ height: `${Math.max(4, (n / peak) * 100)}%` }}
                  />
                );
              })}
            </div>
          ) : (
            <p className="mt-4 rounded-xl bg-[#F6F5F1] p-6 text-center text-sm text-muted">
              No taps or requests yet in this period. They appear here as soon as visitors use the website buttons.
            </p>
          )}
          <div className="mt-2 flex justify-between text-xs text-muted">
            <span>{dayList[0]}</span>
            <span>Today</span>
          </div>

          <h2 className="mt-6 text-sm font-bold uppercase tracking-widest text-muted">Where they came from</h2>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[32rem] text-sm">
              <thead>
                <tr className="text-left text-xs text-muted">
                  <th className="py-2 font-semibold">Source</th>
                  {ACTIONS.map((a) => (
                    <th key={a.key} className="py-2 text-right font-semibold">
                      {a.label.split(" ")[0]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {sources.length ? (
                  sources.map((s) => (
                    <tr key={s.source}>
                      <td className="py-2 font-semibold">{sourceLabel(s.source)}</td>
                      {s.counts.map((c, i) => (
                        <td key={ACTIONS[i]!.key} className="py-2 text-right font-mono">
                          {c}
                        </td>
                      ))}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-3 text-muted">
                      Nothing yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <TrackingStatus />
      </div>

      <section>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold uppercase tracking-widest text-muted">Appointment requests</h2>
          <div className="flex gap-1">
            {FILTERS.map((f) => (
              <Link
                key={f.key}
                href={`/staff/website?days=${days}&show=${f.key}`}
                className={cn(
                  "flex min-h-9 items-center rounded-lg px-3 text-sm font-semibold pointer-coarse:min-h-11",
                  f.key === filter.key ? "bg-ink text-white" : "text-muted hover:bg-ink/5",
                )}
              >
                {f.label}
              </Link>
            ))}
          </div>
        </div>
        {leads.length ? (
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {leads.map((l) => (
              <li key={l.id} className="min-w-0 rounded-2xl border border-line bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-lg font-bold">{l.name}</p>
                    <p className="text-xs text-muted">{formatDateTime(l.createdAt)}</p>
                  </div>
                  <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", STATUS[l.status].style)}>
                    {STATUS[l.status].label}
                  </span>
                </div>
                <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm">
                  <dt className="text-muted">Department</dt>
                  <dd className="truncate">{l.department}</dd>
                  <dt className="text-muted">Preferred</dt>
                  <dd className="truncate">
                    {l.preferredDate ?? "Any day"}, {l.slot}
                  </dd>
                  <dt className="text-muted">Source</dt>
                  <dd className="truncate">
                    {sourceLabel(l.source)}
                    {l.utmCampaign ? ` · ${l.utmCampaign}` : ""}
                  </dd>
                  {l.message ? (
                    <>
                      <dt className="text-muted">Note</dt>
                      <dd className="break-words">{l.message}</dd>
                    </>
                  ) : null}
                </dl>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={`tel:${l.phone}`}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-dept px-3 text-sm font-bold text-white pointer-coarse:min-h-11"
                  >
                    <Phone className="size-4" /> {l.phone}
                  </a>
                  <a
                    href={`https://wa.me/${l.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello ${l.name}, this is ${site.name}. We received your appointment request for ${l.department}.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-line px-3 text-sm font-semibold pointer-coarse:min-h-11"
                  >
                    <MessageCircle className="size-4" /> WhatsApp
                  </a>
                </div>
                <form action={setLeadStatus} className="mt-3 flex flex-wrap gap-1.5 border-t border-line pt-3">
                  <input type="hidden" name="leadId" value={l.id} />
                  {(["CALLED", "BOOKED", "NO_ANSWER", "SPAM"] as const)
                    .filter((s) => s !== l.status)
                    .map((s) => (
                      <SubmitButton
                        key={s}
                        name="status"
                        value={s}
                        className="min-h-9 rounded-lg border border-line px-2.5 text-xs font-semibold hover:bg-ink/5 pointer-coarse:min-h-11"
                      >
                        {STATUS[s].label}
                      </SubmitButton>
                    ))}
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-line bg-white p-6 text-center text-sm text-muted">
            {filter.key === "open" ? "No one is waiting for a call back." : "No requests yet."}
          </p>
        )}
      </section>
    </StaffShell>
  );
}

function TrackingStatus() {
  const checks = [
    { label: "Google Ads conversion tag", ok: Boolean(GADS_ID) },
    {
      label: "Ads conversions (call, WhatsApp, directions, booking)",
      ok: [
        process.env.NEXT_PUBLIC_GADS_LABEL_CALL,
        process.env.NEXT_PUBLIC_GADS_LABEL_WHATSAPP,
        process.env.NEXT_PUBLIC_GADS_LABEL_DIRECTIONS,
        process.env.NEXT_PUBLIC_GADS_LABEL_APPOINTMENT,
      ].every(Boolean),
    },
    { label: "Google Analytics 4", ok: Boolean(GA_ID) },
  ];
  const domain = new URL(site.url).host;
  const links = [
    { label: "Google Ads", href: "https://ads.google.com/aw/overview" },
    { label: "Google Analytics", href: "https://analytics.google.com/analytics/web/" },
    { label: "Search Console", href: `https://search.google.com/search-console?resource_id=sc-domain:${domain.replace(/^www\./, "")}` },
    { label: "Google Business Profile", href: "https://business.google.com/locations" },
  ];
  return (
    <aside className="space-y-4">
      <section className="rounded-2xl border border-line bg-white p-4">
        <h2 className="text-sm font-bold uppercase tracking-widest text-muted">Tracking on {domain}</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {checks.map((c) => (
            <li key={c.label} className="flex items-start gap-2">
              {c.ok ? (
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
              ) : (
                <CircleAlert className="mt-0.5 size-4 shrink-0 text-amber-600" />
              )}
              <span className={c.ok ? "" : "text-muted"}>
                {c.label}
                {c.ok ? "" : " — not connected"}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-2xl border border-line bg-white p-4">
        <h2 className="text-sm font-bold uppercase tracking-widest text-muted">Google dashboards</h2>
        <ul className="mt-2 divide-y divide-line">
          {links.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 items-center justify-between gap-2 text-sm font-semibold hover:text-dept"
              >
                {l.label} <ExternalLink className="size-4 text-muted" />
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted">
          Google numbers take a few hours to update. The counts on this page are live from the website.
        </p>
      </section>
    </aside>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<StaffLoading />}>
      <Website {...props} />
    </Suspense>
  );
}
