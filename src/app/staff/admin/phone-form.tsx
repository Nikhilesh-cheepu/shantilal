"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/staff/submit-button";
import { setPhone, type AdminState } from "../_actions/admin";

export function PhoneForm({ staffId, phone }: { staffId: string; phone: string | null }) {
  const [state, action] = useActionState<AdminState, FormData>(setPhone, {});
  return (
    <form action={action} className="flex min-w-0 flex-1 flex-wrap items-center gap-1 sm:flex-none">
      <input type="hidden" name="staffId" value={staffId} />
      <input
        name="phone"
        type="tel"
        inputMode="numeric"
        defaultValue={phone?.replace(/^\+91/, "") ?? ""}
        placeholder="Mobile"
        aria-label="Mobile for OTP login"
        className="min-h-10 w-full min-w-0 rounded-lg border border-line px-2 py-1.5 text-base pointer-coarse:min-h-11 pointer-fine:text-sm sm:w-32"
      />
      <SubmitButton className="min-h-10 shrink-0 rounded-lg border border-line px-3 text-sm font-semibold pointer-coarse:min-h-11">
        Save
      </SubmitButton>
      {state.error ? <p className="basis-full text-xs font-medium text-red-600">{state.error}</p> : null}
      {state.ok ? <p className="basis-full text-xs font-medium text-emerald-700">{state.ok}</p> : null}
    </form>
  );
}
