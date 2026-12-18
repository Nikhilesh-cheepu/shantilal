import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHero({
  eyebrow,
  title,
  children,
  dark,
  className,
}: {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  dark?: boolean;
  className?: string;
}) {
  return (
    <section className={cn("relative overflow-hidden pt-32 pb-16 sm:pt-40 sm:pb-24 short:pt-24 short:pb-10", dark ? "bg-obsidian text-white" : "bg-alabaster", className)}>
      <div className="container-page">
        <p data-hero className={cn("eyebrow", dark && "eyebrow-light")}>
          {eyebrow}
        </p>
        <h1 data-hero className={cn("display mt-4 max-w-4xl text-4xl sm:text-6xl", dark && "text-white")}>
          {title}
        </h1>
        {children ? (
          <div data-hero className={cn("mt-6 max-w-2xl text-lg leading-relaxed", dark ? "text-white/70" : "text-muted")}>
            {children}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function Breadcrumbs({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 font-mono text-xs text-muted">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 pointer-coarse:-my-3">
        {items.map((item, i) => (
          <li key={item.name} className="flex items-center gap-2">
            {item.href ? (
              <Link href={item.href} className="inline-flex items-center hover:text-ink pointer-coarse:-mx-2 pointer-coarse:min-h-11 pointer-coarse:px-2">
                {item.name}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">
                {item.name}
              </span>
            )}
            {i < items.length - 1 ? <span aria-hidden>/</span> : null}
          </li>
        ))}
      </ol>
    </nav>
  );
}
