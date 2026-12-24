"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/staff/submit-button";
import { createStaff, type AdminState } from "../_actions/admin";

const field =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-trust";

export function NewStaffForm() {
  const [state, action] = useActionState<AdminState, FormData>(createStaff, {});
  return (
    <form
      action={action}
      className="space-y-3 rounded-2xl border border-line bg-white p-4"
    >
      <input name="name" required placeholder="Full name" className={field} />
      <input
        name="username"
        required
        placeholder="Username (e.g. ravi-reception)"
        autoCapitalize="none"
        className={field}
      />
      <select name="role" required defaultValue="RECEPTION" className={field}>
        <option value="RECEPTION">Reception</option>
        <option value="DOCTOR">Doctor</option>
        <option value="PHARMACY">Pharmacy</option>
        <option value="LAB">Lab & scans</option>
        <option value="NURSE">Ward nurse</option>
        <option value="ADMIN">Admin</option>
      </select>
      <input
        name="pin"
        required
        inputMode="numeric"
        pattern="\d{4,6}"
        placeholder="PIN (4–6 digits)"
        className={field}
      />
      <input
        name="phone"
        type="tel"
        inputMode="numeric"
        placeholder="Mobile for OTP login (optional)"
        className={field}
      />
      <input
        name="credential"
        placeholder="Qualification (doctors)"
        className={field}
      />
      <input
        name="department"
        placeholder="Department (doctors)"
        className={field}
      />
      {state.error ? (
        <p className="text-sm font-medium text-red-600">{state.error}</p>
      ) : null}
      {state.ok ? (
        <p className="text-sm font-medium text-emerald-700">{state.ok}</p>
      ) : null}
      <SubmitButton className="w-full rounded-xl bg-dept py-3 font-bold text-white">
        Add
      </SubmitButton>
    </form>
  );
}
