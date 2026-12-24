import { Suspense } from "react";
import { ArrowUpRight, Lightbulb } from "lucide-react";
import { CopyButton } from "@/components/staff/copy-button";
import { StaffLoading, StaffShell } from "@/components/staff/shell";
import { WebsiteTabs } from "@/components/staff/website-tabs";
import { site } from "@/config/site";
import { ACTIONS, AD_COPY, KEYWORD_PLAN, NEGATIVE_KEYWORDS, REPORTS, type Priority } from "@/config/marketing";
import { requireStaff } from "@/lib/staff/session";
import { cn } from "@/lib/utils";

export const metadata = { title: "Growth plan" };

const PRIORITY_STYLE: Record<Priority, string> = {
  "Do now": "bg-rose-100 text-rose-800",
  "This week": "bg-amber-100 text-amber-800",
  "This month": "bg-sky-100 text-sky-800",
};

const card = "rounded-2xl border border-line bg-white p-4";
const heading = "text-sm font-bold uppercase tracking-widest text-muted";

async function Growth() {
  const me = await requireStaff(["RECEPTION"]);
  const negatives = NEGATIVE_KEYWORDS.flatMap((g) => g.words);
  const allKeywords = KEYWORD_PLAN.flatMap((g) => g.keywords);

  return (
    <StaffShell staff={me} title="Website & Google Ads" subtitle="What to fix next, keywords and ad text" active="/staff/website">
      <WebsiteTabs active="/staff/website/growth" />

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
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
