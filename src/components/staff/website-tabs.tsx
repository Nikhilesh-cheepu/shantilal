import Link from "next/link";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/staff/website", label: "Website" },
  { href: "/staff/website/ads", label: "Google Ads report" },
  { href: "/staff/website/growth", label: "Growth plan" },
];

export function WebsiteTabs({ active }: { active: string }) {
  return (
    <nav className="mb-5 flex gap-1 border-b border-line">
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          className={cn(
            "-mb-px flex min-h-10 items-center border-b-2 px-3 text-sm font-semibold pointer-coarse:min-h-11",
            t.href === active ? "border-dept text-ink" : "border-transparent text-muted hover:text-ink",
          )}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
