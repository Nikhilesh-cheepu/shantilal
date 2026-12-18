"use client";

import Link from "next/link";
import { Printer } from "lucide-react";
import { useEffect, type ReactNode } from "react";

export function PrintControls({
  backHref,
  backLabel,
  auto = true,
  children,
}: {
  backHref: string;
  backLabel: string;
  auto?: boolean;
  children?: ReactNode;
}) {
  useEffect(() => {
    if (!auto) return;
    const t = window.setTimeout(() => window.print(), 400);
    return () => window.clearTimeout(t);
  }, [auto]);

  return (
    <div className="px-safe mx-auto mb-6 flex max-w-[calc(148mm+2rem)] flex-wrap gap-3 print:hidden [&>*]:flex-1">
      <button
        onClick={() => window.print()}
        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-obsidian px-5 py-3 font-semibold text-white pointer-coarse:min-h-12"
      >
        <Printer className="size-4" /> Print
      </button>
      <Link
        href={backHref}
        className="inline-flex flex-1 items-center justify-center rounded-xl border border-line bg-white px-5 py-3 font-semibold pointer-coarse:min-h-12"
      >
        {backLabel}
      </Link>
      {children}
    </div>
  );
}
