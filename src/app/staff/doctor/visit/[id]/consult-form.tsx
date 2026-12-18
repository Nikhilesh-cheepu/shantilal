"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import {
  Check,
  FileText,
  History,
  Loader2,
  Mic,
  MicOff,
  Plus,
  Repeat,
  Save,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  COMPLAINTS,
  DAY_OPTIONS,
  DOSES,
  FOLLOW_UPS,
  TESTS,
  defaultQuantity,
} from "@/lib/staff/rx";
import { cn } from "@/lib/utils";
import { avatarGradient, initials } from "@/lib/staff/departments";
import { UploadButton } from "@/components/staff/upload-button";
import {
  completeVisit,
  deletePack,
  savePack,
  startVisit,
  type ConsultationInput,
} from "../../../_actions/doctor";

type Timing = "AFTER_FOOD" | "BEFORE_FOOD" | "ANY";
type Item = ConsultationInput["items"][number];
type Medicine = { id: string; name: string; form: string; stock: number };
type Pack = {
  id: string;
  name: string;
  own: boolean;
  items: Omit<Item, "quantity">[];
};
type HistoryVisit = {
  id: string;
  date: string;
  doctor: string;
  complaints: string[];
  diagnosis: string | null;
  notes: string | null;
  tests: string[];
  items: Item[];
};

type Props = {
  visit: {
    id: string;
    status: string;
    complaints: string[];
    notes: string;
    diagnosis: string;
    tests: string[];
    followUpDays: number;
    items: Item[];
  };
  patient: {
    id: string;
    uhid: string;
    name: string;
    age: number | null;
    sex: string;
    phone: string;
  };
  history: HistoryVisit[];
  documents: { id: string; name: string; mime: string; date: string }[];
  medicines: Medicine[];
  packs: Pack[];
};

const chip = (on: boolean) =>
  cn(
    "inline-flex items-center justify-center rounded-full border px-3.5 py-2 text-sm font-semibold transition active:scale-95 pointer-coarse:min-h-11",
    on
      ? "border-dept bg-dept text-white"
      : "border-line bg-white text-ink hover:border-ink/30",
  );

const cell = (on: boolean) =>
  cn(
    "flex min-h-9 items-center justify-center rounded-lg border px-1 text-sm font-semibold transition active:scale-95 pointer-coarse:min-h-11",
    on
      ? "border-dept bg-dept text-white"
      : "border-line bg-white text-ink hover:border-ink/30",
  );

const toggle = (list: string[], v: string) =>
  list.includes(v) ? list.filter((x) => x !== v) : [...list, v];

const sexShort: Record<string, string> = { MALE: "M", FEMALE: "F", OTHER: "O" };

export function ConsultForm({
  visit,
  patient,
  history,
  documents,
  medicines,
  packs,
}: Props) {
  const router = useRouter();
  const [complaints, setComplaints] = useState(visit.complaints);
  const [notes, setNotes] = useState(visit.notes);
  const [diagnosis, setDiagnosis] = useState(visit.diagnosis);
  const [tests, setTests] = useState(visit.tests);
  const [followUp, setFollowUp] = useState(visit.followUpDays);
  const [items, setItems] = useState<Item[]>(visit.items);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [showHistory, setShowHistory] = useState(false);
  const closed = visit.status === "DISPENSED" || visit.status === "CANCELLED";

  useEffect(() => {
    if (visit.status === "WAITING") void startVisit(visit.id);
  }, [visit.id, visit.status]);

  const medById = useMemo(
    () => new Map(medicines.map((m) => [m.id, m])),
    [medicines],
  );
  const formOf = (i: Pick<Item, "medicineId">) =>
    (i.medicineId ? medById.get(i.medicineId)?.form : undefined) ?? "Tablet";

  function addItem(base: Omit<Item, "quantity">) {
    setItems((prev) => {
      if (base.medicineId && prev.some((p) => p.medicineId === base.medicineId))
        return prev;
      return [
        ...prev,
        {
          ...base,
          quantity: defaultQuantity(formOf(base), base.dose, base.days),
        },
      ];
    });
  }

  function updateItem(index: number, patch: Partial<Item>) {
    setItems((prev) =>
      prev.map((it, i) => {
        if (i !== index) return it;
        const next = { ...it, ...patch };
        if (patch.dose !== undefined || patch.days !== undefined)
          next.quantity = defaultQuantity(formOf(next), next.dose, next.days);
        return next;
      }),
    );
  }

  function submit() {
    setError(null);
    startTransition(async () => {
      try {
        const res = await completeVisit(visit.id, {
          complaints,
          notes: notes.trim() || undefined,
          diagnosis: diagnosis.trim() || undefined,
          tests,
          followUpDays: followUp,
          items,
        });
        if (res?.error) setError(res.error);
      } catch (e) {
        if (e instanceof Error && e.message.includes("NEXT_REDIRECT")) throw e;
        setError("Could not save. Check the connection and try again.");
      }
    });
  }

  return (
    <div className="grid gap-x-8 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start">
      <div className="min-w-0 space-y-5">
        {/* Patient strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dept/25 bg-gradient-to-br from-dept/10 via-white to-white p-4">
          <span
            className={cn(
              "grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-sm font-extrabold text-white shadow-md",
              avatarGradient(patient.name),
            )}
          >
            {initials(patient.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="break-words text-lg font-bold">
              {patient.name}{" "}
              <span className="font-normal text-muted">
                · {patient.age ?? "–"}
                {sexShort[patient.sex]}
              </span>
            </p>
            <p className="font-mono text-sm text-muted">
              {patient.uhid} · {patient.phone}
            </p>
          </div>
          {history.length ? (
            <button
              type="button"
              onClick={() => setShowHistory((v) => !v)}
              className="inline-flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm font-semibold pointer-coarse:min-h-11"
            >
              <History className="size-4" /> {history.length} past visit
              {history.length > 1 ? "s" : ""}
            </button>
          ) : (
            <span className="rounded-full bg-alabaster px-3 py-1 text-xs font-bold text-muted">
              First visit
            </span>
          )}
        </div>

        {showHistory ? (
          <ul className="space-y-3">
            {history.map((h) => (
              <li
                key={h.id}
                className="rounded-2xl border border-line bg-white p-4 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold">
                    {h.date} ·{" "}
                    <span className="font-normal text-muted">{h.doctor}</span>
                  </p>
                  {h.items.length ? (
                    <button
                      type="button"
                      onClick={() => h.items.forEach((i) => addItem(i))}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-trust/10 px-2.5 py-1.5 text-xs font-bold text-trust pointer-coarse:min-h-11 pointer-coarse:px-3"
                    >
                      <Repeat className="size-3.5" /> Repeat medicines
                    </button>
                  ) : null}
                </div>
                {h.complaints.length ? (
                  <p className="mt-1">{h.complaints.join(", ")}</p>
                ) : null}
                {h.diagnosis ? (
                  <p className="mt-1 font-semibold">Dx: {h.diagnosis}</p>
                ) : null}
                {h.notes ? (
                  <p className="mt-1 whitespace-pre-line text-muted">
                    {h.notes}
                  </p>
                ) : null}
                {h.items.length ? (
                  <p className="mt-2 text-muted">
                    {h.items
                      .map((i) => `${i.name} (${i.dose} × ${i.days}d)`)
                      .join(" · ")}
                  </p>
                ) : null}
                {h.tests.length ? (
                  <p className="mt-1 text-muted">Tests: {h.tests.join(", ")}</p>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}

        {/* Complaints */}
        <Section title="Complaints">
          <ChipPicker
            options={COMPLAINTS}
            selected={complaints}
            onToggle={(v) => setComplaints((p) => toggle(p, v))}
          />
        </Section>

        {/* Notes */}
        <Section title="Notes">
          <Dictation value={notes} onChange={setNotes} />
          <input
            value={diagnosis}
            onChange={(e) => setDiagnosis(e.target.value)}
            placeholder="Diagnosis (optional)"
            className="mt-3 w-full rounded-xl border border-line bg-white px-4 py-3 text-base outline-none focus:border-trust"
          />
        </Section>
      </div>

      <div className="min-w-0 space-y-5">
        {/* Medicines */}
        <Section title={`Medicines${items.length ? ` · ${items.length}` : ""}`}>
          {packs.length ? (
            <div className="mb-3 flex flex-wrap gap-2">
              {packs.map((p) => (
                <span
                  key={p.id}
                  className="inline-flex max-w-full items-center overflow-hidden rounded-full border border-trust/30 bg-trust/5"
                >
                  <button
                    type="button"
                    onClick={() => p.items.forEach((i) => addItem(i))}
                    className="truncate px-3.5 py-2 text-sm font-semibold text-trust pointer-coarse:min-h-11"
                  >
                    + {p.name}
                  </button>
                  {p.own ? (
                    <button
                      type="button"
                      aria-label={`Delete pack ${p.name}`}
                      onClick={() => {
                        if (confirm(`Delete pack "${p.name}"?`))
                          void deletePack(p.id).then(() => router.refresh());
                      }}
                      className="grid self-stretch place-items-center border-l border-trust/20 px-2.5 text-trust/60 pointer-coarse:min-w-11"
                    >
                      <X className="size-3.5" />
                    </button>
                  ) : null}
                </span>
              ))}
            </div>
          ) : null}

          <MedicineSearch
            medicines={medicines}
            onPick={(m) =>
              addItem({
                medicineId: m.id,
                name: m.name,
                dose: "1-0-1",
                days: 5,
                timing: "AFTER_FOOD",
              })
            }
            onFree={(name) =>
              addItem({
                medicineId: null,
                name,
                dose: "1-0-1",
                days: 5,
                timing: "AFTER_FOOD",
              })
            }
          />

          <ul className="mt-3 space-y-3">
            {items.map((it, i) => {
              const med = it.medicineId
                ? medById.get(it.medicineId)
                : undefined;
              return (
                <li
                  key={`${it.medicineId ?? it.name}-${i}`}
                  className="rounded-2xl border border-line bg-white p-3 sm:p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="break-words font-bold">{it.name}</p>
                      <p className="text-xs text-muted">
                        {med
                          ? `${med.form} · ${med.stock > 0 ? `${med.stock} in stock` : "out of stock"}`
                          : "Not in pharmacy list"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setItems((p) => p.filter((_, j) => j !== i))
                      }
                      aria-label={`Remove ${it.name}`}
                      className="-m-2 grid size-10 shrink-0 place-items-center rounded-lg text-muted hover:bg-red-50 hover:text-red-600 pointer-coarse:size-11"
                    >
                      <Trash2 className="size-5" />
                    </button>
                  </div>
                  <div className="mt-3 grid grid-cols-4 gap-1.5 sm:grid-cols-7 lg:grid-cols-4 xl:grid-cols-7">
                    {DOSES.map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => updateItem(i, { dose: d })}
                        className={cn(cell(it.dose === d), "font-mono")}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                  <div className="mt-1.5 grid grid-cols-7 gap-1.5">
                    {DAY_OPTIONS.map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => updateItem(i, { days: d })}
                        className={cell(it.days === d)}
                      >
                        {d}d
                      </button>
                    ))}
                  </div>
                  <div className="mt-1.5 grid grid-cols-[repeat(3,minmax(0,1fr))_auto] items-center gap-1.5">
                    {(
                      [
                        ["AFTER_FOOD", "After food"],
                        ["BEFORE_FOOD", "Before food"],
                        ["ANY", "Any time"],
                      ] as [Timing, string][]
                    ).map(([v, label]) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => updateItem(i, { timing: v })}
                        className={cn(
                          cell(it.timing === v),
                          "text-xs sm:text-sm",
                        )}
                      >
                        {label}
                      </button>
                    ))}
                    <label className="flex items-center gap-1 pl-1 text-sm text-muted">
                      <span className="hidden sm:inline">Qty</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={1}
                        value={it.quantity}
                        onChange={(e) =>
                          updateItem(i, {
                            quantity: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                        aria-label={`Quantity of ${it.name}`}
                        className="min-h-9 w-14 rounded-lg border border-line px-1 text-center font-mono text-ink pointer-coarse:min-h-11 sm:w-16"
                      />
                    </label>
                  </div>
                </li>
              );
            })}
          </ul>

          {items.length ? (
            <SavePack items={items} onSaved={() => router.refresh()} />
          ) : null}
        </Section>

        {/* Tests */}
        <Section title="Tests">
          <ChipPicker
            options={TESTS}
            selected={tests}
            onToggle={(v) => setTests((p) => toggle(p, v))}
          />
        </Section>

        {/* Follow-up */}
        <Section title="Review after">
          <div className="flex flex-wrap gap-2">
            {FOLLOW_UPS.map((f) => (
              <button
                key={f.days}
                type="button"
                onClick={() => setFollowUp(f.days)}
                className={chip(followUp === f.days)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </Section>

        {/* Documents */}
        <Section title="Reports & documents">
          <Documents
            patientId={patient.id}
            visitId={visit.id}
            documents={documents}
          />
        </Section>
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-xl bg-red-50 lg:col-span-2 px-4 py-3 text-sm font-medium text-red-700"
        >
          {error}
        </p>
      ) : null}

      {/* Sticky done bar */}
      <div className="hide-while-typing px-safe pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pt-3 backdrop-blur short:pt-2">
        <div className="mx-auto flex max-w-6xl items-center gap-3 2xl:max-w-7xl">
          <p className="hidden flex-1 text-sm text-muted sm:block">
            {items.length} medicine{items.length === 1 ? "" : "s"} ·{" "}
            {tests.length} test{tests.length === 1 ? "" : "s"}
            {followUp ? ` · review in ${followUp}d` : ""}
          </p>
          <button
            type="button"
            disabled={pending || closed}
            onClick={submit}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald py-4 text-lg font-extrabold text-white disabled:opacity-60 sm:max-w-sm short:py-2.5 short:text-base"
          >
            {pending ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <Check className="size-5" />
            )}
            {closed
              ? "Already dispensed"
              : visit.status === "COMPLETED"
                ? "Update & resend"
                : "Done · send to pharmacy"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted">
        <span aria-hidden className="h-4 w-1 rounded-full bg-dept" />
        {title}
      </h2>
      {children}
    </section>
  );
}

function ChipPicker({
  options,
  selected,
  onToggle,
}: {
  options: string[];
  selected: string[];
  onToggle: (v: string) => void;
}) {
  const [custom, setCustom] = useState("");
  const extras = selected.filter((s) => !options.includes(s));
  return (
    <div className="space-y-2 sm:flex sm:flex-wrap sm:gap-2 sm:space-y-0">
      <div className="no-scrollbar -mx-4 grid auto-cols-max grid-flow-col grid-rows-3 gap-2 overflow-x-auto overscroll-x-contain px-4 pb-1 sm:contents">
        {[...options, ...extras].map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={selected.includes(o)}
            onClick={() => onToggle(o)}
            className={chip(selected.includes(o))}
          >
            {o}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const v = custom.trim();
          if (v && !selected.includes(v)) onToggle(v);
          setCustom("");
        }}
        className="flex"
      >
        <input
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          placeholder="Other…"
          className="w-28 rounded-l-full border border-line bg-white px-3.5 py-2 text-base outline-none focus:border-trust pointer-fine:text-sm pointer-coarse:min-h-11"
        />
        <button
          className="grid place-items-center rounded-r-full border border-l-0 border-line bg-white px-3 pointer-coarse:min-w-11"
          aria-label="Add"
        >
          <Plus className="size-4" />
        </button>
      </form>
    </div>
  );
}

function MedicineSearch({
  medicines,
  onPick,
  onFree,
}: {
  medicines: Medicine[];
  onPick: (m: Medicine) => void;
  onFree: (name: string) => void;
}) {
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    return medicines
      .filter((m) => m.name.toLowerCase().includes(t))
      .slice(0, 8);
  }, [q, medicines]);

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-4 top-3.5 size-5 text-muted" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Type 3 letters of a medicine…"
        className="w-full rounded-xl border border-line bg-white py-3 pl-12 pr-4 text-base outline-none focus:border-trust"
      />
      {q.trim() ? (
        <ul className="absolute inset-x-0 top-full z-30 mt-1 max-h-[min(20rem,45dvh)] overflow-auto overscroll-contain rounded-xl border border-line bg-white shadow-xl">
          {results.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => {
                  onPick(m);
                  setQ("");
                }}
                className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-alabaster"
              >
                <span className="font-semibold">{m.name}</span>
                <span
                  className={cn(
                    "text-xs",
                    m.stock > 0 ? "text-muted" : "font-bold text-red-600",
                  )}
                >
                  {m.stock > 0 ? `${m.stock} left` : "Out of stock"}
                </span>
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => {
                onFree(q.trim());
                setQ("");
              }}
              className="flex min-h-12 w-full items-center gap-2 border-t border-line px-4 py-3 text-left text-sm text-muted hover:bg-alabaster"
            >
              <Plus className="size-4" /> Add &quot;{q.trim()}&quot; (not in
              pharmacy list)
            </button>
          </li>
        </ul>
      ) : null}
    </div>
  );
}

function SavePack({ items, onSaved }: { items: Item[]; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [pending, start] = useTransition();
  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-3 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-trust pointer-coarse:min-h-11"
      >
        <Save className="size-4" /> Save these as a one-tap pack
      </button>
    );
  return (
    <div className="mt-3 flex gap-2">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Pack name, e.g. Viral fever"
        className="min-w-0 flex-1 rounded-xl border border-line bg-white px-4 py-2.5 text-base outline-none focus:border-trust"
      />
      <button
        type="button"
        disabled={!name.trim() || pending}
        onClick={() =>
          start(async () => {
            await savePack(name, items);
            setOpen(false);
            setName("");
            onSaved();
          })
        }
        className="rounded-xl bg-trust px-4 font-bold text-white disabled:opacity-50"
      >
        Save
      </button>
    </div>
  );
}

type SpeechRec = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult:
    | ((e: {
        resultIndex: number;
        results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
      }) => void)
    | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};

/** Voice-to-text using the phone's built-in speech recognition (no extra service). */
function Dictation({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [listening, setListening] = useState(false);
  const [lang, setLang] = useState("en-IN");
  const [supported, setSupported] = useState(false);
  const recRef = useRef<SpeechRec | null>(null);
  const valueRef = useRef(value);
  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  useEffect(() => {
    const w = window as unknown as {
      SpeechRecognition?: unknown;
      webkitSpeechRecognition?: unknown;
    };
    // eslint-disable-next-line react-hooks/set-state-in-effect -- feature detection must run in the browser
    setSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
  }, []);

  function start() {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRec;
      webkitSpeechRecognition?: new () => SpeechRec;
    };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (e) => {
      let text = "";
      for (let i = e.resultIndex; i < e.results.length; i++)
        if (e.results[i].isFinal) text += e.results[i][0].transcript;
      if (text.trim()) {
        const cur = valueRef.current;
        onChange(
          `${cur}${cur && !cur.endsWith(" ") && !cur.endsWith("\n") ? " " : ""}${text.trim()}`,
        );
      }
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    rec.start();
    setListening(true);
  }

  function stop() {
    recRef.current?.stop();
    setListening(false);
  }

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white focus-within:border-trust">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
        placeholder={
          supported ? "Tap the mic and speak, or type…" : "Type notes…"
        }
        className="block min-h-28 w-full resize-y px-4 py-3 text-base outline-none short:min-h-20"
      />
      {supported ? (
        <div className="flex items-center gap-2 border-t border-line bg-alabaster/60 px-3 py-2">
          <button
            type="button"
            onClick={listening ? stop : start}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold pointer-coarse:min-h-11",
              listening
                ? "animate-pulse bg-red-600 text-white"
                : "bg-dept text-white",
            )}
          >
            {listening ? (
              <MicOff className="size-4" />
            ) : (
              <Mic className="size-4" />
            )}
            {listening ? "Stop" : "Speak"}
          </button>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            disabled={listening}
            className="rounded-full border border-line bg-white px-3 py-2 text-base pointer-fine:text-sm pointer-coarse:min-h-11"
            aria-label="Dictation language"
          >
            <option value="en-IN">English</option>
            <option value="te-IN">తెలుగు</option>
            <option value="hi-IN">हिंदी</option>
          </select>
        </div>
      ) : null}
    </div>
  );
}

function Documents({
  patientId,
  visitId,
  documents,
}: {
  patientId: string;
  visitId: string;
  documents: { id: string; name: string; mime: string; date: string }[];
}) {
  return (
    <div>
      <UploadButton patientId={patientId} visitId={visitId} />
      {documents.length ? (
        <ul className="mt-3 divide-y divide-line rounded-xl border border-line bg-white">
          {documents.map((d) => (
            <li key={d.id}>
              <a
                href={`/staff/api/documents/${d.id}`}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-12 items-center gap-3 px-4 py-3 text-sm"
              >
                <FileText className="size-4 text-muted" />
                <span className="flex-1 truncate font-semibold">{d.name}</span>
                <span className="text-xs text-muted">{d.date}</span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
