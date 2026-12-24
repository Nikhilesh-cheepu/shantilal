import { cn } from "@/lib/utils";

export type Series = { label: string; color: string };

const shortDay = (d: string) => {
  const [, m, day] = d.split("-");
  return `${Number(day)} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(m) - 1]}`;
};

function niceMax(n: number) {
  if (n <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(n));
  return [1, 2, 2.5, 5, 10].map((s) => s * p).find((s) => s >= n) ?? n;
}

/** Daily bars (left axis) with an optional line on its own scale (right axis). */
export function BarLineChart({
  days,
  bars,
  line,
  barLabel,
  lineLabel,
  barFormat = (n) => String(Math.round(n)),
  lineFormat = (n) => String(Math.round(n)),
  barColor = "#2563eb",
  lineColor = "#f59e0b",
}: {
  days: string[];
  bars: number[];
  line?: number[];
  barLabel: string;
  lineLabel?: string;
  barFormat?: (n: number) => string;
  lineFormat?: (n: number) => string;
  barColor?: string;
  lineColor?: string;
}) {
  const W = 640;
  const H = 220;
  const pad = { l: 44, r: line ? 40 : 12, t: 12, b: 28 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const bMax = niceMax(Math.max(...bars, 0));
  const lMax = line ? niceMax(Math.max(...line, 0)) : 1;
  const step = iw / Math.max(days.length, 1);
  const bw = Math.max(4, Math.min(28, step * 0.62));
  const x = (i: number) => pad.l + step * i + step / 2;
  const every = Math.ceil(days.length / 8);

  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`${barLabel} per day`}>
        {[0, 0.25, 0.5, 0.75, 1].map((f) => {
          const y = pad.t + ih * (1 - f);
          return (
            <g key={f}>
              <line x1={pad.l} x2={W - pad.r} y1={y} y2={y} stroke="#e7e5e0" strokeDasharray={f ? "3 4" : undefined} />
              <text x={pad.l - 6} y={y + 4} textAnchor="end" className="fill-[#8a8780] text-[10px]">
                {barFormat(bMax * f)}
              </text>
              {line ? (
                <text x={W - pad.r + 6} y={y + 4} className="fill-[#b7791f] text-[10px]">
                  {lineFormat(lMax * f)}
                </text>
              ) : null}
            </g>
          );
        })}
        {bars.map((v, i) => {
          const h = (v / bMax) * ih;
          return (
            <rect key={days[i]} x={x(i) - bw / 2} y={pad.t + ih - h} width={bw} height={Math.max(h, v ? 1 : 0)} rx={3} fill={barColor}>
              <title>
                {`${shortDay(days[i])}: ${barFormat(v)} ${barLabel.toLowerCase()}${
                  line ? `, ${lineFormat(line[i])} ${lineLabel?.toLowerCase()}` : ""
                }`}
              </title>
            </rect>
          );
        })}
        {line ? (
          <>
            <polyline
              fill="none"
              stroke={lineColor}
              strokeWidth={2.5}
              strokeLinejoin="round"
              points={line.map((v, i) => `${x(i)},${pad.t + ih - (v / lMax) * ih}`).join(" ")}
            />
            {line.map((v, i) => (
              <circle key={days[i]} cx={x(i)} cy={pad.t + ih - (v / lMax) * ih} r={3} fill="#fff" stroke={lineColor} strokeWidth={2} />
            ))}
          </>
        ) : null}
        {days.map((d, i) =>
          i % every === 0 || i === days.length - 1 ? (
            <text key={d} x={x(i)} y={H - 8} textAnchor="middle" className="fill-[#8a8780] text-[10px]">
              {shortDay(d)}
            </text>
          ) : null,
        )}
      </svg>
      <figcaption className="mt-1 flex flex-wrap gap-4 text-xs text-muted">
        <Legend color={barColor} label={barLabel} />
        {line && lineLabel ? <Legend color={lineColor} label={lineLabel} line /> : null}
      </figcaption>
    </figure>
  );
}

/** Stacked daily bars, one colour per series. */
export function StackedBars({ days, series, values }: { days: string[]; series: Series[]; values: number[][] }) {
  const W = 640;
  const H = 200;
  const pad = { l: 36, r: 12, t: 12, b: 28 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const totals = values.map((v) => v.reduce((a, b) => a + b, 0));
  const max = niceMax(Math.max(...totals, 0));
  const step = iw / Math.max(days.length, 1);
  const bw = Math.max(4, Math.min(28, step * 0.62));
  const every = Math.ceil(days.length / 8);

  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Results per day by type">
        {[0, 0.5, 1].map((f) => {
          const y = pad.t + ih * (1 - f);
          return (
            <g key={f}>
              <line x1={pad.l} x2={W - pad.r} y1={y} y2={y} stroke="#e7e5e0" strokeDasharray={f ? "3 4" : undefined} />
              <text x={pad.l - 6} y={y + 4} textAnchor="end" className="fill-[#8a8780] text-[10px]">
                {Math.round(max * f)}
              </text>
            </g>
          );
        })}
        {values.map((v, i) => {
          const cx = pad.l + step * i + step / 2;
          let y = pad.t + ih;
          return (
            <g key={days[i]}>
              <title>{`${shortDay(days[i])}: ${series.map((s, j) => `${s.label} ${Math.round(v[j])}`).join(", ")}`}</title>
              {v.map((n, j) => {
                const h = (n / max) * ih;
                y -= h;
                return n ? <rect key={series[j].label} x={cx - bw / 2} y={y} width={bw} height={h} fill={series[j].color} /> : null;
              })}
              {totals[i] ? (
                <text x={cx} y={y - 4} textAnchor="middle" className="fill-[#4a4843] text-[10px] font-bold">
                  {Math.round(totals[i])}
                </text>
              ) : null}
            </g>
          );
        })}
        {days.map((d, i) =>
          i % every === 0 || i === days.length - 1 ? (
            <text key={d} x={pad.l + step * i + step / 2} y={H - 8} textAnchor="middle" className="fill-[#8a8780] text-[10px]">
              {shortDay(d)}
            </text>
          ) : null,
        )}
      </svg>
      <figcaption className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        {series.map((s) => (
          <Legend key={s.label} color={s.color} label={s.label} />
        ))}
      </figcaption>
    </figure>
  );
}

/** Horizontal bar list — label, bar, value. */
export function BarList({
  items,
  format = (n) => n.toLocaleString("en-IN", { maximumFractionDigits: 0 }),
  color = "#2563eb",
}: {
  items: { label: string; value: number; note?: string; tone?: "bad" | "good" }[];
  format?: (n: number) => string;
  color?: string;
}) {
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <ul className="space-y-2.5">
      {items.map((i) => (
        <li key={i.label}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate">
              {i.label}
              {i.note ? <span className="ml-1.5 text-xs text-muted">{i.note}</span> : null}
            </span>
            <span className="shrink-0 font-mono font-bold">{format(i.value)}</span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#F1EFEA]">
            <div
              className={cn("h-full rounded-full", i.tone === "bad" && "bg-rose-500", i.tone === "good" && "bg-emerald-500")}
              style={{ width: `${(i.value / max) * 100}%`, background: i.tone ? undefined : color }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Shown → clicked → result funnel with step conversion rates. */
export function Funnel({ steps }: { steps: { label: string; value: number }[] }) {
  const max = Math.max(steps[0]?.value ?? 1, 1);
  return (
    <ol className="space-y-2">
      {steps.map((s, i) => {
        const prev = steps[i - 1]?.value;
        const width = Math.max(6, Math.sqrt(s.value / max) * 100);
        return (
          <li key={s.label}>
            <div className="flex items-baseline justify-between text-sm">
              <span className="font-semibold">{s.label}</span>
              <span className="font-mono">
                <b>{s.value.toLocaleString("en-IN", { maximumFractionDigits: 0 })}</b>
                {prev ? <span className="ml-2 text-xs text-muted">{((s.value / prev) * 100).toFixed(1)}%</span> : null}
              </span>
            </div>
            <div className="mt-1 h-7 rounded-lg bg-gradient-to-r from-blue-600 to-sky-400" style={{ width: `${width}%` }} />
          </li>
        );
      })}
    </ol>
  );
}

function Legend({ color, label, line }: { color: string; label: string; line?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn("inline-block", line ? "h-0.5 w-4" : "size-2.5 rounded-sm")} style={{ background: color }} />
      {label}
    </span>
  );
}
