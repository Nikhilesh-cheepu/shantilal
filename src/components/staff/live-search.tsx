"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useTransition, type ComponentProps } from "react";
import { Loader2 } from "lucide-react";

/** Search box that updates `?q=` as you type, so results filter live (Enter still submits the surrounding form). */
export function LiveSearchInput({ className, ...props }: Omit<ComponentProps<"input">, "name" | "onChange">) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <>
      <input
        {...props}
        name="q"
        autoComplete="off"
        className={className}
        onChange={(e) => {
          const value = e.target.value;
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => {
            const next = new URLSearchParams(params);
            if (value.trim()) next.set("q", value.trim());
            else next.delete("q");
            next.delete("new");
            const qs = next.toString();
            start(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
          }, 250);
        }}
      />
      {pending ? (
        <Loader2 className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted" aria-hidden />
      ) : null}
    </>
  );
}
