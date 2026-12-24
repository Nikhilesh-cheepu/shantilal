"use client";

import { useEffect, useState } from "react";
import { RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";

const WAIT_SECONDS = 30;

/** "Resend code" link that unlocks 30 s after the last SMS, or straight away when the code can no longer be used. */
export function ResendCode({
  sentAt,
  onResend,
  disabled,
  urgent,
  className,
}: {
  sentAt: number;
  onResend: () => void;
  disabled?: boolean;
  urgent?: boolean;
  className?: string;
}) {
  const [now, setNow] = useState(() => Date.now());
  const left = urgent ? 0 : Math.max(0, WAIT_SECONDS - Math.floor((now - sentAt) / 1000));

  useEffect(() => {
    if (left <= 0) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [left]);

  return (
    <button
      type="button"
      onClick={onResend}
      disabled={disabled || left > 0}
      className={cn(
        "inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold underline-offset-4 disabled:text-muted disabled:no-underline",
        urgent ? "rounded-xl bg-amber-100 px-3 text-amber-900 underline" : "underline",
        className,
      )}
    >
      <RotateCw className="size-4" aria-hidden />
      {left > 0 ? `Resend code in ${left}s` : "Resend code"}
    </button>
  );
}
