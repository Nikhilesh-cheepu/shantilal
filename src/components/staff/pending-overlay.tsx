"use client";

import { Loader2 } from "lucide-react";
import { useFormStatus } from "react-dom";

/** Dims its parent form's button and shows a spinner while the action runs. */
export function PendingOverlay() {
  const { pending } = useFormStatus();
  if (!pending) return null;
  return (
    <span className="absolute inset-0 z-10 grid place-items-center rounded-[inherit] bg-black/25 backdrop-blur-[2px]">
      <Loader2 className="size-8 animate-spin text-white" />
    </span>
  );
}
