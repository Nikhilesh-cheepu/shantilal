"use client";

import { useActionState, useState } from "react";
import { SubmitButton } from "@/components/staff/submit-button";
import { cn } from "@/lib/utils";
import { saveResult, type ResultState } from "../../_actions/lab";

/** Quick-start text so the technician only fills in numbers. */
const TEMPLATES: Record<string, string> = {
  CBC: "Hb:  g/dL\nTLC:  /cumm\nPlatelets:  lakh/cumm\nDLC: N  % L  % M  % E  %",
  "Platelet count": "Platelets:  lakh/cumm",
  RBS: "Random blood sugar:  mg/dL",
  HbA1c: "HbA1c:  %",
  LFT: "T. bilirubin:  mg/dL\nSGOT:  U/L\nSGPT:  U/L\nALP:  U/L\nAlbumin:  g/dL",
  RFT: "Urea:  mg/dL\nCreatinine:  mg/dL\nSodium:  mmol/L\nPotassium:  mmol/L",
  "Lipid profile": "Total cholesterol:  mg/dL\nTriglycerides:  mg/dL\nHDL:  mg/dL\nLDL:  mg/dL",
  "Thyroid profile": "T3:  ng/dL\nT4:  µg/dL\nTSH:  µIU/mL",
  "Dengue NS1/IgM": "NS1 antigen: \nIgM: \nIgG: ",
  Widal: "S. Typhi O: \nS. Typhi H: \nS. Paratyphi AH: \nS. Paratyphi BH: ",
  Malaria: "Malaria antigen (Pf/Pv): ",
  "Urine routine": "Colour: \nAlbumin: \nSugar: \nPus cells:  /hpf\nRBC:  /hpf",
  ECG: "Rhythm: \nRate:  bpm\nImpression: ",
  "X-ray": "Findings: \nImpression: ",
  Ultrasound: "Findings: \nImpression: ",
};

export function ResultForm({
  orderId,
  test,
  result,
  abnormal,
  done,
}: {
  orderId: string;
  test: string;
  result: string;
  abnormal: boolean;
  done: boolean;
}) {
  const [state, action] = useActionState<ResultState, FormData>(saveResult, {});
  const [flag, setFlag] = useState(abnormal);
  return (
    <form action={action} className="space-y-3 rounded-3xl border border-line bg-white p-4 shadow-sm sm:p-5">
      <input type="hidden" name="orderId" value={orderId} />
      <label className="block">
        <span className="mb-1 block text-sm font-bold">Result</span>
        <textarea
          name="result"
          defaultValue={result || TEMPLATES[test] || ""}
          rows={8}
          className="w-full resize-y rounded-2xl border border-line px-4 py-3 font-mono text-base outline-none focus:border-dept focus:ring-4 focus:ring-dept/15"
        />
      </label>
      <div className="grid grid-cols-2 gap-2">
        {[false, true].map((v) => (
          <button
            key={String(v)}
            type="button"
            onClick={() => setFlag(v)}
            className={cn(
              "min-h-12 rounded-xl border font-bold",
              flag === v
                ? v
                  ? "border-red-600 bg-red-600 text-white"
                  : "border-emerald-600 bg-emerald-600 text-white"
                : "border-line bg-white",
            )}
          >
            {v ? "Abnormal — alert doctor" : "Normal"}
          </button>
        ))}
      </div>
      {flag ? <input type="hidden" name="abnormal" value="on" /> : null}
      {state.error ? <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">{state.error}</p> : null}
      <SubmitButton className="w-full rounded-2xl bg-dept py-4 text-lg font-extrabold text-white" pendingText="Sending…">
        {done ? "Update result" : "Save & send to doctor"}
      </SubmitButton>
    </form>
  );
}
