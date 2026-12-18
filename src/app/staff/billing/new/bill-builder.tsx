"use client";

import { useMemo, useState, useTransition } from "react";
import { Loader2, Minus, Plus, Search, Trash2 } from "lucide-react";
import { avatarGradient, initials } from "@/lib/staff/departments";
import { totals, type BillLine } from "@/lib/staff/bill-math";
import { PAY_MODES, rupees } from "@/lib/staff/money";
import { cn } from "@/lib/utils";
import { createBill } from "../../_actions/billing";

type CatalogueItem = BillLine & { key: string; group: string };
type Row = BillLine & { id: number };

const GROUP_TONE: Record<string, string> = {
  Consultation: "bg-teal-50 text-teal-700",
  Medicine: "bg-violet-50 text-violet-700",
  Lab: "bg-sky-50 text-sky-700",
  Scan: "bg-cyan-50 text-cyan-700",
  Procedure: "bg-amber-50 text-amber-800",
  Other: "bg-zinc-100 text-zinc-600",
};

const KIND_GROUP: Record<BillLine["kind"], string> = {
  CONSULTATION: "Consultation",
  MEDICINE: "Medicine",
  LAB: "Lab",
  SCAN: "Scan",
  PROCEDURE: "Procedure",
  ROOM: "Other",
  OTHER: "Other",
};

const rupeeInput = (paise: number) => (paise / 100).toString();

let nextId = 1;

export function BillBuilder({
  patient,
  visitId,
  admissionId,
  initial,
  catalogue,
}: {
  patient: { id: string; name: string; uhid: string; phone: string };
  visitId: string | null;
  admissionId: string | null;
  initial: BillLine[];
  catalogue: CatalogueItem[];
}) {
  const [rows, setRows] = useState<Row[]>(() => initial.map((l) => ({ ...l, id: nextId++ })));
  const [q, setQ] = useState("");
  const [discount, setDiscount] = useState(0);
  const [mode, setMode] = useState<(typeof PAY_MODES)[number]["value"]>("CASH");
  const [received, setReceived] = useState<number | null>(null);
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const t = useMemo(() => totals(rows, discount), [rows, discount]);
  const amountReceived = received ?? t.total;

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (term.length < 2) return [];
    return catalogue.filter((c) => c.name.toLowerCase().includes(term)).slice(0, 8);
  }, [q, catalogue]);

  const update = (id: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const add = (item: BillLine) => {
    setRows((rs) => {
      const same = rs.find((r) => r.name === item.name && r.rate === item.rate);
      return same ? rs.map((r) => (r === same ? { ...r, qty: r.qty + 1 } : r)) : [...rs, { ...item, id: nextId++ }];
    });
    setQ("");
  };

  function save() {
    setError(null);
    start(async () => {
      const res = await createBill({
        patientId: patient.id,
        visitId,
        admissionId,
        lines: rows.map((r) => ({ kind: r.kind, name: r.name, code: r.code, qty: r.qty, rate: r.rate, gstRate: r.gstRate })),
        discount,
        note: note || undefined,
        payment: { amount: Math.max(0, amountReceived), mode, reference: reference || undefined },
      });
      if (res?.error) setError(res.error);
    });
  }

  return (
    <div className="grid gap-x-8 gap-y-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-start">
      <div className="min-w-0 space-y-4">
        <div className="flex items-center gap-3 rounded-2xl border border-dept/25 bg-gradient-to-br from-dept/10 via-white to-white p-4">
          <span className={cn("grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-sm font-extrabold text-white shadow-md", avatarGradient(patient.name))}>
            {initials(patient.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-lg font-bold">{patient.name}</p>
            <p className="font-mono text-sm text-muted">
              {patient.uhid} · {patient.phone}
            </p>
          </div>
        </div>

        <div className="relative">
          <label className="relative block">
            <span className="sr-only">Add item</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Add test, medicine, procedure…"
              className="w-full rounded-2xl border border-line bg-white py-3.5 pl-12 pr-4 text-base outline-none focus:border-dept focus:ring-4 focus:ring-dept/15"
            />
          </label>
          {q.trim().length >= 2 ? (
            <ul className="absolute inset-x-0 top-full z-30 mt-1 max-h-80 overflow-auto rounded-2xl border border-line bg-white p-1 shadow-xl">
              {results.map((c) => (
                <li key={c.key}>
                  <button
                    type="button"
                    onClick={() => add(c)}
                    className="flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-alabaster"
                  >
                    <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[0.7rem] font-bold", GROUP_TONE[c.group])}>{c.group}</span>
                    <span className="min-w-0 flex-1 truncate font-semibold">{c.name}</span>
                    <span className="shrink-0 font-mono text-sm">{rupees(c.rate)}</span>
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => add({ kind: "OTHER", name: q.trim(), code: null, qty: 1, rate: 0, gstRate: 0 })}
                  className="flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-dept hover:bg-alabaster"
                >
                  <Plus className="size-4" /> Add “{q.trim()}” as a custom item
                </button>
              </li>
            </ul>
          ) : null}
        </div>

        {rows.length ? (
          <ul className="space-y-2">
            {rows.map((r) => (
              <li key={r.id} className="rounded-2xl border border-line bg-white p-3 shadow-sm">
                <div className="flex items-start gap-2">
                  <span className={cn("mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-[0.7rem] font-bold", GROUP_TONE[KIND_GROUP[r.kind]])}>
                    {r.kind === "ROOM" ? "Room" : KIND_GROUP[r.kind]}
                  </span>
                  <input
                    value={r.name}
                    onChange={(e) => update(r.id, { name: e.target.value })}
                    aria-label="Item name"
                    className="min-w-0 flex-1 rounded-lg px-1 font-semibold outline-none focus:bg-alabaster"
                  />
                  <button
                    type="button"
                    onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))}
                    aria-label={`Remove ${r.name}`}
                    className="-m-1 grid size-10 shrink-0 place-items-center rounded-lg text-muted hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 sm:flex-nowrap">
                  <div className="flex items-center rounded-xl border border-line">
                    <button
                      type="button"
                      aria-label="Less"
                      onClick={() => update(r.id, { qty: Math.max(1, r.qty - 1) })}
                      className="grid size-10 place-items-center text-muted pointer-coarse:size-11"
                    >
                      <Minus className="size-4" />
                    </button>
                    <input
                      inputMode="numeric"
                      value={r.qty}
                      onChange={(e) => update(r.id, { qty: Math.max(1, Number(e.target.value.replace(/\D/g, "")) || 1) })}
                      aria-label="Quantity"
                      className="w-12 text-center font-mono font-bold outline-none"
                    />
                    <button
                      type="button"
                      aria-label="More"
                      onClick={() => update(r.id, { qty: r.qty + 1 })}
                      className="grid size-10 place-items-center text-muted pointer-coarse:size-11"
                    >
                      <Plus className="size-4" />
                    </button>
                  </div>
                  <span className="text-sm text-muted">×</span>
                  <label className="flex items-center rounded-xl border border-line px-2">
                    <span className="text-sm text-muted">₹</span>
                    <input
                      inputMode="decimal"
                      defaultValue={rupeeInput(r.rate)}
                      onChange={(e) => update(r.id, { rate: Math.max(0, Math.round(Number(e.target.value) * 100) || 0) })}
                      aria-label="Rate"
                      className="h-10 w-20 bg-transparent px-1 font-mono outline-none pointer-coarse:h-11"
                    />
                  </label>
                  <select
                    value={r.gstRate}
                    onChange={(e) => update(r.id, { gstRate: Number(e.target.value) })}
                    aria-label="GST"
                    className="h-10 rounded-xl border border-line bg-white px-2 text-sm pointer-coarse:h-11"
                  >
                    {[0, 5, 12, 18].map((g) => (
                      <option key={g} value={g}>
                        {g ? `GST ${g}%` : "No GST"}
                      </option>
                    ))}
                  </select>
                  <span className="ml-auto font-mono text-base font-bold tabular-nums">{rupees(r.qty * r.rate)}</span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-muted">Search above to add items.</p>
        )}
      </div>

      <aside className="min-w-0 space-y-4 lg:sticky lg:top-20">
        <div className="rounded-3xl border border-line bg-white p-4 shadow-sm sm:p-5">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Items ({rows.length})</dt>
              <dd className="font-mono">{rupees(t.gross)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Discount</dt>
              <dd className="flex items-center rounded-xl border border-line px-2">
                <span className="text-muted">₹</span>
                <input
                  inputMode="decimal"
                  placeholder="0"
                  onChange={(e) => setDiscount(Math.max(0, Math.round(Number(e.target.value) * 100) || 0))}
                  aria-label="Discount in rupees"
                  className="h-10 w-24 bg-transparent px-1 text-right font-mono outline-none"
                />
              </dd>
            </div>
            {[...t.byRate.entries()]
              .filter(([rate]) => rate > 0)
              .map(([rate, v]) => (
                <div key={rate} className="flex justify-between text-xs text-muted">
                  <dt>
                    incl. GST {rate}% (CGST {rupees(v.cgst)} + SGST {rupees(v.sgst)})
                  </dt>
                  <dd className="font-mono">{rupees(v.cgst + v.sgst)}</dd>
                </div>
              ))}
            <div className="flex items-baseline justify-between border-t border-line pt-3">
              <dt className="font-bold">Total</dt>
              <dd className="font-mono text-2xl font-extrabold text-dept">{rupees(t.total)}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-3xl border border-line bg-white p-4 shadow-sm sm:p-5">
          <p className="mb-2 text-sm font-bold">Payment</p>
          <div className="flex flex-wrap gap-2">
            {PAY_MODES.map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => setMode(m.value)}
                className={cn(
                  "min-h-11 rounded-xl border px-4 text-sm font-semibold",
                  mode === m.value ? "border-dept bg-dept text-white" : "border-line bg-white",
                )}
              >
                {m.label}
              </button>
            ))}
          </div>
          <label className="mt-3 flex items-center gap-2 rounded-xl border border-line px-3">
            <span className="shrink-0 text-sm text-muted">Received ₹</span>
            <input
              inputMode="decimal"
              value={rupeeInput(amountReceived)}
              onChange={(e) => setReceived(Math.max(0, Math.round(Number(e.target.value) * 100) || 0))}
              className="h-12 min-w-0 flex-1 bg-transparent text-right font-mono text-lg font-bold outline-none"
            />
          </label>
          {amountReceived < t.total ? (
            <p className="mt-2 text-sm font-semibold text-red-600">Due later: {rupees(t.total - amountReceived)}</p>
          ) : null}
          {mode !== "CASH" ? (
            <input
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder={mode === "UPI" ? "UPI ref / last 4 digits (optional)" : "Reference (optional)"}
              className="mt-3 h-12 w-full rounded-xl border border-line px-3 outline-none focus:border-dept"
            />
          ) : null}
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Note on bill (optional)"
            className="mt-3 h-12 w-full rounded-xl border border-line px-3 outline-none focus:border-dept"
          />
        </div>
      </aside>

      <div className="hide-while-typing px-safe pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pt-3 backdrop-blur short:pt-2">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 pb-3 2xl:max-w-7xl">
          {error ? <p className="text-sm font-semibold text-red-600">{error}</p> : null}
          <button
            type="button"
            onClick={save}
            disabled={pending || !rows.length}
            className="flex items-center justify-center gap-2 rounded-2xl bg-dept py-4 text-lg font-extrabold text-white shadow-lg disabled:opacity-50 sm:ml-auto sm:min-w-96 short:py-2.5 short:text-base"
          >
            {pending ? <Loader2 className="size-5 animate-spin" /> : null}
            Save bill · {rupees(t.total)}
          </button>
        </div>
      </div>
    </div>
  );
}
