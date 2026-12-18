"use client";

import { useActionState, useMemo, useState } from "react";
import { ArrowRight, Lock, Search, X } from "lucide-react";
import { PendingOverlay } from "@/components/staff/pending-overlay";
import { SubmitButton } from "@/components/staff/submit-button";
import { avatarGradient, initials } from "@/lib/staff/departments";
import { enterAs, enterWithPin, type PinState } from "../../_actions/auth";

type Person = { id: string; name: string; department: string | null; credential: string | null };

export function PeoplePicker({
  area,
  people,
  open,
  searchable,
}: {
  area: string;
  people: Person[];
  open: boolean;
  searchable: boolean;
}) {
  const [q, setQ] = useState("");
  const [chosen, setChosen] = useState<Person | null>(null);
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? people.filter((p) => `${p.name} ${p.department ?? ""}`.toLowerCase().includes(t)) : people;
  }, [q, people]);

  return (
    <div>
      {searchable ? (
        <label className="relative mb-5 block">
          <span className="sr-only">Search</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name or department…"
            className="w-full rounded-2xl border border-line bg-white py-3.5 pl-12 pr-4 text-base shadow-sm outline-none focus:border-dept focus:ring-4 focus:ring-dept/15"
          />
        </label>
      ) : null}

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => {
          const card = (
            <>
              <span className={`grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-sm font-extrabold text-white shadow-md ${avatarGradient(p.name)}`}>
                {initials(p.name)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">{p.name}</span>
                <span className="block truncate text-sm text-muted">{p.department ?? p.credential ?? "\u00a0"}</span>
              </span>
              {open ? <ArrowRight className="size-5 shrink-0 text-dept" /> : <Lock className="size-4 shrink-0 text-muted" />}
            </>
          );
          const cls =
            "relative flex min-h-[4.5rem] w-full items-center gap-3 overflow-hidden rounded-2xl border border-line bg-white p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-dept/40 hover:shadow-md active:scale-[0.99]";
          return (
            <li key={p.id}>
              {open ? (
                <form action={enterAs}>
                  <input type="hidden" name="area" value={area} />
                  <input type="hidden" name="staffId" value={p.id} />
                  <button className={cls}>
                    {card}
                    <PendingOverlay />
                  </button>
                </form>
              ) : (
                <button type="button" onClick={() => setChosen(p)} className={cls}>
                  {card}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {shown.length === 0 ? <p className="py-10 text-center text-muted">No one matches “{q}”.</p> : null}

      {chosen ? <PinSheet area={area} person={chosen} onClose={() => setChosen(null)} /> : null}
    </div>
  );
}

function PinSheet({ area, person, onClose }: { area: string; person: Person; onClose: () => void }) {
  const [state, action] = useActionState<PinState, FormData>(enterWithPin, {});
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <form
        action={action}
        onClick={(e) => e.stopPropagation()}
        className="pb-safe w-full max-w-sm rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl sm:pb-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className={`grid size-12 place-items-center rounded-2xl bg-gradient-to-br text-sm font-extrabold text-white ${avatarGradient(person.name)}`}>
              {initials(person.name)}
            </span>
            <div>
              <p className="font-bold">{person.name}</p>
              <p className="text-sm text-muted">Enter your PIN</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-11 place-items-center rounded-full text-muted hover:bg-alabaster">
            <X className="size-5" />
          </button>
        </div>
        <input type="hidden" name="area" value={area} />
        <input type="hidden" name="staffId" value={person.id} />
        <input
          name="pin"
          type="password"
          inputMode="numeric"
          autoComplete="current-password"
          pattern="\d*"
          maxLength={6}
          autoFocus
          placeholder="••••"
          className="mt-5 w-full rounded-2xl border border-line px-4 py-4 text-center text-2xl tracking-[0.6em] outline-none focus:border-dept focus:ring-4 focus:ring-dept/15"
        />
        {state.error ? (
          <p role="alert" className="mt-3 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
            {state.error}
          </p>
        ) : null}
        <SubmitButton className="mt-4 w-full rounded-2xl bg-dept py-4 text-base font-bold text-white hover:bg-dept-deep" pendingText="Checking…">
          Enter
        </SubmitButton>
      </form>
    </div>
  );
}
