import { cn } from "@/lib/utils";

type Props = { rating: number; dark?: boolean; className?: string };

export function TrustCounters({ rating, dark, className }: Props) {
  const stats = [
    { to: 21, decimals: 0, suffix: "+", label: "Specialist departments" },
    { to: 24, decimals: 0, suffix: "/7", label: "Emergency, ICU & OT" },
    { to: rating, decimals: 1, suffix: "★", label: "Google verified care" },
  ];
  return (
    <dl className={cn("grid grid-cols-3 gap-4 sm:gap-8", className)}>
      {stats.map((s) => (
        <div key={s.label} data-hero className="flex flex-col-reverse justify-end">
          <dt className={cn("order-2 mt-1 text-[0.7rem] font-semibold leading-snug sm:text-sm", dark ? "text-white/60" : "text-muted")}>
            {s.label}
          </dt>
          <dd
            data-counter
            data-to={s.to}
            data-decimals={s.decimals}
            data-suffix={s.suffix}
            className={cn("font-mono text-3xl font-bold tracking-tight sm:text-5xl", s.suffix === "★" ? "text-gold" : dark ? "text-white" : "text-ink")}
          >
            {s.to.toFixed(s.decimals)}
            {s.suffix}
          </dd>
        </div>
      ))}
    </dl>
  );
}
